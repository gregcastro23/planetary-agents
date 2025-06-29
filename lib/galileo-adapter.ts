// Define Galileo response types
type GalileoResponse = {
  text: string
  finish_reason: string
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

// Minimal local type definitions for compatibility
export type ModelProvider = {
  id: string;
  name: string;
};

export type GenerateTextOptions = {
  prompt: string;
  system?: string;
  maxTokens?: number;
  temperature?: number;
};

export type GenerateTextResult = {
  text: string;
  finishReason: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
};

export type StreamTextOptions = GenerateTextOptions;

export type AIModel = {
  id: string;
  provider: ModelProvider;
  displayName: string;
  generateText: (options: GenerateTextOptions) => Promise<GenerateTextResult>;
  streamText: (options: StreamTextOptions) => Promise<{
    text: Promise<string>;
    fullResponse: Promise<GenerateTextResult>;
  }>;
};

export function galileo(modelId: string): AIModel {
  return {
    id: `galileo:${modelId}`,
    provider: {
      id: "galileo" as ModelProvider["id"],
      name: "Galileo AI",
    },
    displayName: `Galileo ${modelId}`,

    generateText: async (options: GenerateTextOptions): Promise<GenerateTextResult> => {
      // Ensure API key is available
      const apiKey = process.env.GALILEO_API_KEY
      if (!apiKey) {
        throw new Error("GALILEO_API_KEY is not defined or is set to a placeholder value")
      }
      
      // Check if the API key is just a placeholder
      if (apiKey === "your_galileo_api_key_here") {
        throw new Error("GALILEO_API_KEY is set to a placeholder value. Please set a real API key.")
      }

      try {
        const response = await fetch("https://api.galileo.ai/v1/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: modelId,
            prompt: options.prompt,
            system: options.system || undefined,
            max_tokens: options.maxTokens || 1000,
            temperature: options.temperature || 0.7,
          }),
        })

        if (!response.ok) {
          const errorText = await response.text()
          console.error(`Galileo API error (${response.status}): ${errorText}`)
          throw new Error(`Galileo API error (${response.status}): ${errorText}`)
        }

        const data = (await response.json()) as GalileoResponse

        return {
          text: data.text,
          finishReason: data.finish_reason,
          usage: {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens,
          },
        }
      } catch (error) {
        console.error("Error calling Galileo API:", error)
        throw error
      }
    },

    streamText: async (options: StreamTextOptions) => {
      // For simplicity, we'll implement a non-streaming version that returns the full result
      // In a production environment, you would implement proper streaming
      const result = await galileo(modelId).generateText(options)

      // Return a promise that resolves immediately with the text
      const textPromise = Promise.resolve(result.text)

      // Return a promise that resolves with the full response
      const fullResponsePromise = Promise.resolve(result)

      return {
        text: textPromise,
        fullResponse: fullResponsePromise,
      }
    },
  }
}
