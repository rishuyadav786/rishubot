import { ResponseBlock } from '../../models/message.model';

const FLOWCHART = `flowchart TD
    A[User sends message] --> B{Attachments?}
    B -- Yes --> C[Validate & preview files]
    B -- No --> D[Build request payload]
    C --> D
    D --> E[Call AgentService]
    E --> F{useMockApi?}
    F -- true --> G[MockAgentService generates blocks]
    F -- false --> H[Backend streams real tokens]
    G --> I[Render response blocks]
    H --> I`;

const SEQUENCE = `sequenceDiagram
    participant U as User
    participant C as ChatInput
    participant S as ChatStore
    participant A as AgentService
    U->>C: Type & send message
    C->>S: addMessage(userMsg)
    S->>A: streamMessage(prompt)
    A-->>S: block updates (streaming)
    S-->>C: render MessageBubble
    A-->>S: done`;

const ARCHITECTURE = `flowchart LR
    subgraph Frontend
        UI[Angular Components] --> Store[Signal Stores]
        Store --> API[API Layer]
    end
    subgraph Backend
        Gateway[API Gateway]
        LLM[LLM Provider]
    end
    API -- HTTP / Stream --> Gateway
    Gateway --> LLM
    LLM --> Gateway
    Gateway --> API`;

export function generateDiagramResponse(prompt: string): ResponseBlock[] {
  const lower = prompt.toLowerCase();
  const isSequence = lower.includes('sequence');
  const isArchitecture = lower.includes('architecture') || lower.includes('system');

  const { definition, diagramType, title } = isSequence
    ? { definition: SEQUENCE, diagramType: 'sequence' as const, title: 'Request sequence' }
    : isArchitecture
      ? { definition: ARCHITECTURE, diagramType: 'architecture' as const, title: 'System architecture' }
      : { definition: FLOWCHART, diagramType: 'flowchart' as const, title: 'Message flow' };

  return [
    { type: 'text', markdown: `Here's a diagram illustrating that flow:` },
    { type: 'diagram', diagramType, title, definition },
  ];
}
