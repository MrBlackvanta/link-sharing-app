type Handlers = { element(element: RewrittenElement): void };

function wrap(target: Element): RewrittenElement {
  const element: RewrittenElement = {
    setAttribute(name, value) {
      target.setAttribute(name, value);
      return element;
    },
    setInnerContent(content, options) {
      if (options?.html) target.innerHTML = content;
      else target.textContent = content;
      return element;
    },
    append(content) {
      target.insertAdjacentHTML("beforeend", content);
      return element;
    },
    remove() {
      target.remove();
      return element;
    },
  };
  return element;
}

export class TestHtmlRewriter {
  private readonly rules: [string, Handlers][] = [];

  on(selector: string, handlers: Handlers) {
    this.rules.push([selector, handlers]);
    return this;
  }

  transform(response: Response) {
    const rewrite = (html: string) => {
      const page = new DOMParser().parseFromString(html, "text/html");
      for (const [selector, handlers] of this.rules) {
        for (const match of page.querySelectorAll(selector)) {
          handlers.element(wrap(match));
        }
      }
      return page.documentElement.outerHTML;
    };
    return new Response(
      new ReadableStream({
        async start(controller) {
          const html = rewrite(await response.text());
          controller.enqueue(new TextEncoder().encode(html));
          controller.close();
        },
      }),
    );
  }
}
