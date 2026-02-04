import type { HttpContext } from '@adonisjs/core/http'
import { OpenAI } from 'openai'
import env from '#start/env'

const openai = new OpenAI({
  apiKey: env.get('OPENAI_API_KEY'),
})

// GTO Ranges for reference
const GTO_RANGES: Record<string, string[]> = {
  UTG: ['AA', 'KK', 'QQ', 'JJ', 'TT', 'AKs', 'AKo', 'AQs', 'AJs', 'KQs'],
  'UTG+1': ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', 'AKs', 'AKo', 'AQs', 'AQo', 'AJs', 'KQs', 'KJs'],
  MP: [
    'AA',
    'KK',
    'QQ',
    'JJ',
    'TT',
    '99',
    '88',
    'AKs',
    'AKo',
    'AQs',
    'AQo',
    'AJs',
    'ATs',
    'KQs',
    'KQo',
    'KJs',
    'QJs',
  ],
  'MP+1': [
    'AA',
    'KK',
    'QQ',
    'JJ',
    'TT',
    '99',
    '88',
    '77',
    'AKs',
    'AKo',
    'AQs',
    'AQo',
    'AJs',
    'ATs',
    'A9s',
    'KQs',
    'KQo',
    'KJs',
    'KTs',
    'QJs',
    'QTs',
    'JTs',
  ],
  HJ: [
    'AA',
    'KK',
    'QQ',
    'JJ',
    'TT',
    '99',
    '88',
    '77',
    '66',
    'AKs',
    'AKo',
    'AQs',
    'AQo',
    'AJs',
    'AJo',
    'ATs',
    'A9s',
    'A8s',
    'KQs',
    'KQo',
    'KJs',
    'KJo',
    'KTs',
    'QJs',
    'QTs',
    'JTs',
    'T9s',
  ],
  CO: [
    'AA',
    'KK',
    'QQ',
    'JJ',
    'TT',
    '99',
    '88',
    '77',
    '66',
    '55',
    'AKs',
    'AKo',
    'AQs',
    'AQo',
    'AJs',
    'AJo',
    'ATs',
    'ATo',
    'A9s',
    'A8s',
    'A7s',
    'A6s',
    'A5s',
    'A4s',
    'A3s',
    'A2s',
    'KQs',
    'KQo',
    'KJs',
    'KJo',
    'KTs',
    'K9s',
    'QJs',
    'QJo',
    'QTs',
    'Q9s',
    'JTs',
    'J9s',
    'T9s',
    '98s',
    '87s',
    '76s',
    '65s',
  ],
  BTN: [
    'AA',
    'KK',
    'QQ',
    'JJ',
    'TT',
    '99',
    '88',
    '77',
    '66',
    '55',
    '44',
    '33',
    '22',
    'AKs',
    'AKo',
    'AQs',
    'AQo',
    'AJs',
    'AJo',
    'ATs',
    'ATo',
    'A9s',
    'A9o',
    'A8s',
    'A7s',
    'A6s',
    'A5s',
    'A4s',
    'A3s',
    'A2s',
    'KQs',
    'KQo',
    'KJs',
    'KJo',
    'KTs',
    'KTo',
    'K9s',
    'K8s',
    'K7s',
    'K6s',
    'K5s',
    'QJs',
    'QJo',
    'QTs',
    'QTo',
    'Q9s',
    'Q8s',
    'JTs',
    'JTo',
    'J9s',
    'J8s',
    'T9s',
    'T8s',
    '98s',
    '97s',
    '87s',
    '86s',
    '76s',
    '75s',
    '65s',
    '64s',
    '54s',
    '53s',
    '43s',
  ],
  SB: [
    'AA',
    'KK',
    'QQ',
    'JJ',
    'TT',
    '99',
    '88',
    '77',
    '66',
    '55',
    '44',
    'AKs',
    'AKo',
    'AQs',
    'AQo',
    'AJs',
    'AJo',
    'ATs',
    'A9s',
    'A8s',
    'A7s',
    'A6s',
    'A5s',
    'A4s',
    'A3s',
    'A2s',
    'KQs',
    'KQo',
    'KJs',
    'KJo',
    'KTs',
    'K9s',
    'K8s',
    'QJs',
    'QJo',
    'QTs',
    'Q9s',
    'JTs',
    'J9s',
    'T9s',
    '98s',
    '87s',
    '76s',
    '65s',
    '54s',
  ],
  BB: [
    'AA',
    'KK',
    'QQ',
    'JJ',
    'TT',
    '99',
    '88',
    '77',
    '66',
    '55',
    '44',
    '33',
    '22',
    'AKs',
    'AKo',
    'AQs',
    'AQo',
    'AJs',
    'AJo',
    'ATs',
    'ATo',
    'A9s',
    'A9o',
    'A8s',
    'A8o',
    'A7s',
    'A6s',
    'A5s',
    'A4s',
    'A3s',
    'A2s',
    'KQs',
    'KQo',
    'KJs',
    'KJo',
    'KTs',
    'KTo',
    'K9s',
    'K8s',
    'K7s',
    'K6s',
    'K5s',
    'K4s',
    'K3s',
    'K2s',
    'QJs',
    'QJo',
    'QTs',
    'QTo',
    'Q9s',
    'Q8s',
    'Q7s',
    'Q6s',
    'Q5s',
    'JTs',
    'JTo',
    'J9s',
    'J8s',
    'J7s',
    'T9s',
    'T9o',
    'T8s',
    'T7s',
    '98s',
    '97s',
    '96s',
    '87s',
    '86s',
    '85s',
    '76s',
    '75s',
    '65s',
    '64s',
    '54s',
    '53s',
    '43s',
    '32s',
  ],
}

export default class GtoAnalysisController {
  /**
   * Analyze a poker hand using GTO strategy
   * POST /api/gto/analyze
   */
  async analyze({ request, response }: HttpContext) {
    try {
      const {
        card1,
        card2,
        position,
        flop1,
        flop2,
        flop3,
        turn,
        river,
        opponentActions,
        bigBlind = 1,
        smallBlind = 0.5,
      } = request.body()

      // Get hand notation
      const handNotation = this.getHandNotation(card1, card2)

      // Check if hand is in GTO range
      const isInRange = GTO_RANGES[position]?.some(
        (h) => h === handNotation || h === handNotation.slice(0, 2)
      )

      // Determine current street
      let currentStreet = 'preflop'
      if (river) currentStreet = 'river'
      else if (turn) currentStreet = 'turn'
      else if (flop1 && flop2 && flop3) currentStreet = 'flop'

      // Build hand context
      let handContext = `TUS CARTAS: ${card1.toUpperCase()} ${card2.toUpperCase()} (${handNotation})
TU POSICIÓN: ${position}
FASE ACTUAL: ${currentStreet.toUpperCase()}
BLINDS: SB=${smallBlind}BB, BB=${bigBlind}BB`

      if (flop1 && flop2 && flop3) {
        handContext += `\nFLOP: ${flop1.toUpperCase()} ${flop2.toUpperCase()} ${flop3.toUpperCase()}`
      }
      if (turn) {
        handContext += `\nTURN: ${turn.toUpperCase()}`
      }
      if (river) {
        handContext += `\nRIVER: ${river.toUpperCase()}`
      }

      // Add opponent actions
      if (opponentActions) {
        const formatActions = (actions: any) => {
          return Object.entries(actions)
            .filter(([_, actionData]) => actionData)
            .map(([pos, actionData]: [string, any]) => {
              if (typeof actionData === 'string') {
                // Backward compatibility
                return `${pos}: ${actionData}`
              }
              const { action, amount } = actionData
              if (amount) {
                return `${pos}: ${action} ${amount}BB`
              }
              return `${pos}: ${action}`
            })
            .join(', ')
        }

        if (opponentActions.preflop && Object.keys(opponentActions.preflop).length > 0) {
          const preflopActions = formatActions(opponentActions.preflop)
          if (preflopActions) handContext += `\nACCIONES PREFLOP: ${preflopActions}`
        }
        if (
          currentStreet !== 'preflop' &&
          opponentActions.flop &&
          Object.keys(opponentActions.flop).length > 0
        ) {
          const flopActions = formatActions(opponentActions.flop)
          if (flopActions) handContext += `\nACCIONES FLOP: ${flopActions}`
        }
        if (
          (currentStreet === 'turn' || currentStreet === 'river') &&
          opponentActions.turn &&
          Object.keys(opponentActions.turn).length > 0
        ) {
          const turnActions = formatActions(opponentActions.turn)
          if (turnActions) handContext += `\nACCIONES TURN: ${turnActions}`
        }
        if (
          currentStreet === 'river' &&
          opponentActions.river &&
          Object.keys(opponentActions.river).length > 0
        ) {
          const riverActions = formatActions(opponentActions.river)
          if (riverActions) handContext += `\nACCIONES RIVER: ${riverActions}`
        }
      }

      // Call OpenAI
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'Eres un experto en poker Texas Hold\'em y estrategia GTO. Analiza las situaciones de poker y da recomendaciones precisas.',
          },
          {
            role: 'user',
            content: `Analiza esta situación de poker Texas Hold'em:

${handContext}

${currentStreet === 'preflop' ? `La mano ${isInRange ? 'ESTÁ' : 'NO está'} en el rango de apertura GTO estándar para ${position}.` : ''}

Considerando:
- Tus cartas y posición
- Las cartas comunitarias (si hay)
- Las acciones previas de los oponentes CON SUS TAMAÑOS DE APUESTA
- Los blinds y el pot actual (calcula pot odds si hay raises)
- Stack sizes implícitos basados en las apuestas

Analiza RÁPIDAMENTE:
1. ¿Cuál es la mejor acción GTO en ESTE momento (${currentStreet})? (RESPUESTA DIRECTA)
2. Si hay raises/all-ins, ¿los pot odds justifican la jugada?
3. Explica MUY BREVEMENTE (1 línea) por qué

Responde en español con el siguiente formato JSON:
{
  "primaryAction": "fold|call|raise|3bet|4bet|all-in|check|mixed",
  "frequency": 100,
  "mixedStrategy": {
    "fold": 0,
    "call": 50,
    "raise": 50,
    "check": 0
  },
  "explanation": "explicación detallada",
  "wasCorrect": true,
  "luckFactor": "skill|luck|bad_beat|cooler"
}`,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      })

      const analysis = JSON.parse(completion.choices[0].message.content || '{}')

      return response.ok({
        ...analysis,
        handStrength: isInRange ? 'Premium' : 'Standard',
        inRange: isInRange,
        currentStreet,
      })
    } catch (error) {
      console.error('GTO Analysis error:', error)
      return response.internalServerError({ message: 'Failed to analyze hand' })
    }
  }

  /**
   * Generate post-hand analysis
   * POST /api/gto/post-hand
   */
  async postHandAnalysis({ request, response }: HttpContext) {
    try {
      const handData = request.body()

      const hasPostflop = handData.flop1 || handData.flop2 || handData.flop3

      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'Eres un coach de poker Texas Hold\'em experto. Analiza manos completas y proporciona feedback educativo específico por cada calle.',
          },
          {
            role: 'user',
            content: `Analiza esta mano completa de poker en detalle:

TUS CARTAS: ${handData.card1} ${handData.card2}
TU POSICIÓN: ${handData.position}

PREFLOP:
${handData.opponentActions?.preflop ? `- Acciones oponentes: ${Object.entries(handData.opponentActions.preflop).filter(([_, a]) => a).map(([p, a]) => `${p} ${a}`).join(', ')}` : '- Sin acciones previas'}
- TU ACCIÓN: ${handData.actionTaken}

${hasPostflop ? `
FLOP: ${handData.flop1 || '?'} ${handData.flop2 || '?'} ${handData.flop3 || '?'}
${handData.opponentActions?.flop ? `- Acciones: ${Object.entries(handData.opponentActions.flop).filter(([_, a]) => a).map(([p, a]) => `${p} ${a}`).join(', ')}` : ''}

${handData.turn ? `TURN: ${handData.turn}
${handData.opponentActions?.turn ? `- Acciones: ${Object.entries(handData.opponentActions.turn).filter(([_, a]) => a).map(([p, a]) => `${p} ${a}`).join(', ')}` : ''}` : ''}

${handData.river ? `RIVER: ${handData.river}
${handData.opponentActions?.river ? `- Acciones: ${Object.entries(handData.opponentActions.river).filter(([_, a]) => a).map(([p, a]) => `${p} ${a}`).join(', ')}` : ''}` : ''}` : ''}

RESULTADO FINAL: ${handData.result === 'win' ? 'GANASTE' : handData.result === 'lose' ? 'PERDISTE' : 'FOLDEASTE'}
P/L: ${handData.profitLoss ? `${handData.profitLoss} BB` : 'No especificado'}

Analiza CALLE POR CALLE las decisiones del jugador:
${hasPostflop ? `
- PREFLOP: Evalúa la decisión inicial considerando las acciones de los oponentes
- FLOP: Analiza cómo conectó con el board y si su decisión fue correcta según el contexto
- TURN: ${handData.turn ? 'Evalúa el impacto del turn y la decisión tomada' : 'No llegó al turn'}
- RIVER: ${handData.river ? 'Analiza la decisión final' : 'No llegó al river'}
` : '- PREFLOP: Evalúa la decisión preflop tomada'}
- LECCIONES: 2-3 puntos específicos: qué hizo BIEN ✓ y qué debe MEJORAR ✗

Sé directo y educativo. El objetivo es APRENDER de cada calle.

Responde en español con el siguiente formato JSON:
{
  "preflop": "análisis del preflop",
  "flop": "análisis del flop",
  "turn": "análisis del turn",
  "river": "análisis del river",
  "lessons": ["lección 1", "lección 2", "lección 3"]
}`,
          },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      })

      const analysis = JSON.parse(completion.choices[0].message.content || '{}')

      return response.ok(analysis)
    } catch (error) {
      console.error('Post-hand analysis error:', error)
      return response.internalServerError({ message: 'Failed to generate post-hand analysis' })
    }
  }

  /**
   * Get hand notation from two cards
   */
  private getHandNotation(card1: string, card2: string): string {
    const rank1 = card1[0]
    const rank2 = card2[0]
    const suit1 = card1[1]
    const suit2 = card2[1]

    const rankOrder = 'AKQJT98765432'
    const isPair = rank1 === rank2
    const isSuited = suit1 === suit2

    let notation: string
    if (isPair) {
      notation = rank1 + rank1
    } else {
      const first = rankOrder.indexOf(rank1) < rankOrder.indexOf(rank2) ? rank1 : rank2
      const second = rankOrder.indexOf(rank1) < rankOrder.indexOf(rank2) ? rank2 : rank1
      notation = first + second + (isSuited ? 's' : 'o')
    }

    return notation
  }
}