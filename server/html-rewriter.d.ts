type RewrittenElement = {
  setAttribute(name: string, value: string): RewrittenElement;
  setInnerContent(
    content: string,
    options?: { html: boolean },
  ): RewrittenElement;
  append(content: string, options?: { html: boolean }): RewrittenElement;
  remove(): RewrittenElement;
};

declare class HTMLRewriter {
  on(
    selector: string,
    handlers: { element(element: RewrittenElement): void },
  ): this;
  transform(response: Response): Response;
}
