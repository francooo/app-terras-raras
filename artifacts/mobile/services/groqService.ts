import { fetch } from "expo/fetch";
import { ChatMessage } from "@/types";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama3-70b-8192";

const SYSTEM_PROMPT = `Você é um especialista em geologia, química e mercado financeiro, com foco em elementos de terras raras e minerais estratégicos do Brasil.
Responda sempre em português do Brasil, de forma clara, didática e com dados atualizados.
Quando relevante, mencione o impacto econômico, aplicações industriais (ex: baterias, ímãs, chips, energia verde) e a posição do Brasil no cenário mundial.
Seja objetivo mas completo. Máximo de 400 palavras por resposta, a menos que o usuário peça mais detalhes.`;

function getApiKey(): string | null {
  return process.env.EXPO_PUBLIC_GROQ_API_KEY || null;
}

// Resposta mock para quando a chave não está disponível
function getMockResponse(userMessage: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes("nióbio") || lower.includes("niobio")) {
    return `O **nióbio** (Nb, número atômico 41) é um dos minerais mais estratégicos do Brasil — e o país controla **~98% das reservas mundiais**!\n\n🌍 **Onde é encontrado?**\nPrincipalmente em Araxá (MG), operada pela CBMM, e Catalão (GO). O minério é a pirocloro, um óxido de nióbio.\n\n⚙️ **Aplicações principais:**\n• **Aço HSLA** — 4 kg de Nb por tonelada de aço torna o metal muito mais resistente e leve\n• **Supercondutores** — usado em aceleradores de partículas (CERN)\n• **Baterias de nióbio** — nova tecnologia permite carga em 6 minutos\n\n💰 **Impacto econômico:**\nO Brasil exporta ~90% da produção mundial de nióbio. Com a expansão dos EVs e da construção sustentável, a demanda cresce 5-7% ao ano. É um dos ativos estratégicos mais subestimados do Brasil.`;
  }
  if (lower.includes("lítio") || lower.includes("litio")) {
    return `O **lítio** (Li, número atômico 3) é o metal da revolução energética! O Brasil tem as **5ª maiores reservas mundiais**, concentradas em Minas Gerais.\n\n🔋 **Por que é tão importante?**\nÉ o componente central das baterias de íon-lítio que alimentam smartphones, laptops e veículos elétricos (EVs).\n\n🌍 **Brasil no cenário mundial:**\n• Integra o "Triângulo do Lítio" com Argentina e Chile\n• Mina de Grota do Cirilo (Sigma Lithium) em plena produção\n• Reservas estimadas em 95 mil toneladas\n\n📈 **Perspectiva de mercado:**\nCom a transição energética, a demanda por lítio deve crescer 500% até 2040. O Brasil tem oportunidade histórica de agregar valor processando o lítio internamente.`;
  }
  if (lower.includes("terras raras") || lower.includes("rare earth")) {
    return `**Terras raras** são um grupo de 17 elementos metálicos (lantanídeos + escândio e ítrio) essenciais para tecnologias modernas.\n\n🇧🇷 **Brasil no mundo:**\nSomos o **2º maior detentor de reservas** do planeta, com ~21 milhões de toneladas estimadas. A China domina a produção (60%), mas as instabilidades geopolíticas valorizam as reservas brasileiras.\n\n⚡ **Por que são "estratégicos"?**\n• **Neodímio/Praseodímio** → ímãs de motores elétricos e turbinas eólicas\n• **Disprósio/Térbio** → melhoram ímãs em altas temperaturas\n• **Cério/Lantânio** → catalisadores e baterias NiMH\n• **Európio/Térbio** → cores em telas OLED\n\n💡 **Oportunidade brasileira:**\nO Brasil ainda exporta quase toda sua produção sem processar. Agregar valor localmente (separação, ligas, ímãs) pode multiplicar por 100x o valor gerado.\n\nDeseja saber mais sobre algum elemento específico?`;
  }
  return `Excelente pergunta sobre **minerais estratégicos do Brasil**!\n\nO Brasil é um dos países mais ricos do mundo em recursos minerais estratégicos, sendo:\n• 🥇 **1º lugar** em reservas de nióbio (~98% mundial)\n• 🥈 **2º lugar** em reservas de terras raras\n• **Top 5** em lítio, manganês e outros elementos críticos\n\nEsses minerais são fundamentais para a **transição energética** (baterias, ímãs para EVs e energia eólica) e para a **eletrônica** (chips, telas, fibras ópticas).\n\n_Configure sua chave GROQ API nas configurações do app para obter respostas detalhadas e personalizadas sobre qualquer elemento ou investimento!_\n\nPosso ajudar com informações sobre algum elemento específico?`;
}

export async function askGroq(
  messages: { role: string; content: string }[],
  onChunk?: (chunk: string) => void
): Promise<string> {
  const apiKey = getApiKey();

  if (!apiKey) {
    const lastUserMessage = messages.filter((m) => m.role === "user").pop();
    const mock = getMockResponse(lastUserMessage?.content || "");
    if (onChunk) {
      const words = mock.split(" ");
      for (let i = 0; i < words.length; i++) {
        await new Promise((r) => setTimeout(r, 40));
        onChunk((i === 0 ? "" : " ") + words[i]);
      }
    }
    return mock;
  }

  try {
    const payload = {
      model: MODEL,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      stream: !!onChunk,
      max_tokens: 800,
      temperature: 0.7,
    };

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`GROQ API error: ${response.status}`);
    }

    if (onChunk && response.body) {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullText += content;
              onChunk(content);
            }
          } catch {
            // ignore parse errors
          }
        }
      }
      return fullText;
    } else {
      const data = await response.json();
      return data.choices?.[0]?.message?.content || "";
    }
  } catch (error) {
    const mock = getMockResponse(
      messages.filter((m) => m.role === "user").pop()?.content || ""
    );
    if (onChunk) {
      const words = mock.split(" ");
      for (let i = 0; i < words.length; i++) {
        await new Promise((r) => setTimeout(r, 40));
        onChunk((i === 0 ? "" : " ") + words[i]);
      }
    }
    return mock;
  }
}

export async function generateElementSummary(
  elementName: string,
  elementSymbol: string
): Promise<string> {
  const message = `Explique de forma completa o elemento ${elementName} (${elementSymbol}), suas propriedades, onde é encontrado no Brasil, suas principais aplicações industriais e tecnológicas, e qual é sua importância para o mercado atual.`;
  return askGroq([{ role: "user", content: message }]);
}

export async function generateNewsSummary(newsTitle: string): Promise<string> {
  const message = `Analise e resuma em 3 bullet points a seguinte notícia sobre terras raras ou minerais estratégicos: "${newsTitle}". Seja conciso e foque nos impactos econômicos e estratégicos para o Brasil.`;
  return askGroq([{ role: "user", content: message }]);
}

export async function generateInvestmentAnalysis(
  ticker: string,
  title: string,
  relatedElements: string[]
): Promise<string> {
  const message = `Faça uma análise de mercado sucinta do ativo ${ticker} (${title}), relacionado aos elementos: ${relatedElements.join(", ")}. Analise perspectivas de demanda, riscos geopolíticos e potencial para o investidor brasileiro.`;
  return askGroq([{ role: "user", content: message }]);
}
