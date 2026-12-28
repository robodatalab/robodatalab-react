import * as Vitest from "vitest";
import * as monaco from "monaco-editor/editor/editor.api";
import * as React from "react";
import * as ReactDomClient from "react-dom/client";

import MarkdownEditor from "../../src/markdown/MarkdownEditor";

Vitest.describe("MarkdownEditor", () => {
    let root: ReactDomClient.Root;

    Vitest.beforeEach(() => {
        (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
        const container = document.createElement("div");
        document.body.replaceChildren(container);
        root = ReactDomClient.createRoot(container);
    });

    Vitest.afterEach(async () => {
        await React.act(async () => {
            root.unmount();
        });
    });

    Vitest.it("read-only renderer", async () => {
        await React.act(async () => {
            root.render(
                <MarkdownEditor
                    id="tested-component"
                    disabled={true}
                    markdown={"# Header 1\nThis is regular text"}
                />,
            );
        });

        Vitest.expect(
            document.getElementById("tested-component")!.innerHTML,
        ).toBe("<h1>Header 1</h1>\n<p>This is regular text</p>\n");
    });

    Vitest.it("editable renderer", async () => {
        await React.act(async () => {
            root.render(
                <MarkdownEditor
                    id="tested-component"
                    disabled={false}
                    markdown={"# Header 1\nThis is regular text"}
                />,
            );
        });

        const openEditors = monaco.editor.getEditors();
        const textsBeingEdited = openEditors.map((editor) => editor.getValue());
        Vitest.expect(textsBeingEdited).toEqual([
            "# Header 1\nThis is regular text",
        ]);
    });

    Vitest.it("read-only renderer after quitting edit mode", async () => {
        await React.act(async () => {
            root.render(
                <MarkdownEditor
                    id="tested-component"
                    disabled={false}
                    markdown={"# Header 1\nThis is regular text"}
                />,
            );
        });

        await React.act(async () => {
            window.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Escape" }),
            );
        });

        Vitest.expect(
            document.getElementById("tested-component")!.innerHTML,
        ).toBe("<h1>Header 1</h1>\n<p>This is regular text</p>\n");
    });

    Vitest.it("children of the read-only renderer", async () => {
        await React.act(async () => {
            root.render(
                <MarkdownEditor
                    disabled={true}
                    markdown="# Header 1"
                >
                    <div id="tested-component">child component</div>
                </MarkdownEditor>,
            );
        });

        Vitest.expect(
            document.getElementById("tested-component")!.textContent,
        ).toBe("child component");
    });

    Vitest.it("children of the editable renderer", async () => {
        await React.act(async () => {
            root.render(
                <MarkdownEditor
                    disabled={false}
                    markdown="# Header 1"
                >
                    <div id="tested-component">child component</div>
                </MarkdownEditor>,
            );
        });

        Vitest.expect(
            document.getElementById("tested-component")!.textContent,
        ).toBe("child component");
    });

    Vitest.describe("only one editor instance can be active at a time", () => {
        Vitest.it("the double clicked editor becomes active", async () => {
            await React.act(async () => {
                root.render(
                    <>
                        <MarkdownEditor
                            id="first-editor"
                            disabled={true}
                            markdown="# Header 1"
                        />
                        <MarkdownEditor
                            id="second-editor"
                            disabled={true}
                            markdown="# Header 2"
                        />
                    </>,
                );
            });

            await React.act(async () => {
                document
                    .getElementById("second-editor")!
                    .dispatchEvent(
                        new MouseEvent("dblclick", { bubbles: true }),
                    );
            });

            Vitest.expect(
                document.getElementById("first-editor")!.innerHTML,
            ).toBe("<h1>Header 1</h1>\n");
            const openEditors = monaco.editor.getEditors();
            const textsBeingEdited = openEditors.map((editor) =>
                editor.getValue(),
            );
            Vitest.expect(textsBeingEdited).toEqual(["# Header 2"]);
        });

        Vitest.it(
            "the active editor stops being active when another is double clicked",
            async () => {
                Vitest.vi.useFakeTimers();
                await React.act(async () => {
                    root.render(
                        <>
                            <MarkdownEditor
                                id="first-editor"
                                disabled={true}
                                markdown="# Header 1"
                            />
                            <MarkdownEditor
                                id="second-editor"
                                disabled={true}
                                markdown="# Header 2"
                            />
                        </>,
                    );
                });
                await React.act(async () => {
                    document
                        .getElementById("first-editor")!
                        .dispatchEvent(
                            new MouseEvent("dblclick", { bubbles: true }),
                        );
                });

                await React.act(async () => {
                    document
                        .getElementById("second-editor")!
                        .dispatchEvent(
                            new MouseEvent("dblclick", { bubbles: true }),
                        );
                });
                await React.act(async () => {
                    Vitest.vi.advanceTimersByTime(5000);
                });
                Vitest.vi.useRealTimers();

                Vitest.expect(
                    document.getElementById("first-editor")!.innerHTML,
                ).toBe("<h1>Header 1</h1>\n");
                const openEditors = monaco.editor.getEditors();
                const textsBeingEdited = openEditors.map((editor) =>
                    editor.getValue(),
                );
                Vitest.expect(textsBeingEdited).toEqual(["# Header 2"]);
            },
        );
    });
});

Vitest.describe("MarkdownEditor text locator", () => {
    let root: ReactDomClient.Root;

    Vitest.beforeEach(() => {
        (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
        const container = document.createElement("div");
        document.body.replaceChildren(container);
        root = ReactDomClient.createRoot(container);
    });

    Vitest.afterEach(async () => {
        await React.act(async () => {
            root.unmount();
        });
        Vitest.vi.restoreAllMocks();
    });

    Vitest.it("names the function that locates its text", async () => {
        await React.act(async () => {
            root.render(
                <MarkdownEditor
                    disabled={true}
                    markdown="111 *222* 333"
                />,
            );
        });

        Vitest.expect(
            document
                .querySelector("[data-text-locator]")!
                .getAttribute("data-text-locator"),
        ).toBe("rectanglesOfRenderedText");
    });

    Vitest.it(
        "locates the drawn text of the markdown characters it is given",
        async () => {
            const getClientRects = Vitest.vi
                .spyOn(Range.prototype, "getClientRects")
                .mockReturnValue([
                    { left: 10, right: 40, top: 100, bottom: 118 },
                ] as unknown as DOMRectList);
            await React.act(async () => {
                root.render(
                    <MarkdownEditor
                        disabled={true}
                        markdown="111 *222* 333"
                    />,
                );
            });
            const textLocatorElement = document.querySelector(
                "[data-text-locator]",
            ) as unknown as Record<
                string,
                (from: number, to: number) => unknown
            >;

            const textRectangles = textLocatorElement.rectanglesOfRenderedText(
                4,
                9,
            );

            Vitest.expect(textRectangles).toEqual([
                { left: 10, top: 100, right: 40, bottom: 118 },
            ]);
            Vitest.expect(getClientRects.mock.contexts.at(-1)!.toString()).toBe(
                "222",
            );
        },
    );
});

Vitest.describe("MarkdownEditor hook for its children", () => {
    let root: ReactDomClient.Root;

    Vitest.beforeEach(() => {
        (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
        const container = document.createElement("div");
        document.body.replaceChildren(container);
        root = ReactDomClient.createRoot(container);
    });

    Vitest.afterEach(async () => {
        await React.act(async () => {
            root.unmount();
        });
        Vitest.vi.restoreAllMocks();
    });

    Vitest.it("gives a child the rectangles of the drawn text", async () => {
        Vitest.vi
            .spyOn(Range.prototype, "getClientRects")
            .mockReturnValue([
                { left: 10, right: 40, top: 100, bottom: 118 },
            ] as unknown as DOMRectList);
        const rectanglesSeen: unknown[] = [];
        function TestedChild() {
            const renderedMarkdown = MarkdownEditor.useAccessRenderedMarkdown();
            React.useEffect(() => {
                const rectangles = renderedMarkdown.rectanglesOfRenderedText(
                    4,
                    9,
                );
                rectanglesSeen.push(...rectangles);
            }, [renderedMarkdown]);
            return null;
        }

        await React.act(async () => {
            root.render(
                <MarkdownEditor disabled={true} markdown="111 *222* 333">
                    <TestedChild />
                </MarkdownEditor>,
            );
        });

        Vitest.expect(rectanglesSeen).toEqual([
            { left: 10, top: 100, right: 40, bottom: 118 },
        ]);
    });
});

Vitest.describe("MarkdownEditor look while editing", () => {
    let container: HTMLElement;
    let root: ReactDomClient.Root;

    Vitest.beforeEach(() => {
        (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
        container = document.createElement("div");
        document.body.replaceChildren(container);
        root = ReactDomClient.createRoot(container);
    });

    Vitest.afterEach(async () => {
        await React.act(async () => {
            root.unmount();
        });
    });

    Vitest.it("uses the font of the element around it", async () => {
        container.style.fontFamily = "Georgia";
        container.style.fontSize = "19px";
        container.style.fontWeight = "700";

        await React.act(async () => {
            root.render(<MarkdownEditor disabled={false} markdown="111" />);
        });

        const editor = monaco.editor.getEditors()[0];
        const fontInfo = editor.getOption(monaco.editor.EditorOption.fontInfo);
        Vitest.expect(fontInfo.fontFamily).toBe("Georgia");
        Vitest.expect(fontInfo.fontSize).toBe(19);
        Vitest.expect(fontInfo.fontWeight).toBe("700");
    });

    Vitest.it("uses the dark theme when the text around it is light", async () => {
        container.style.color = "rgb(230, 230, 230)";

        await React.act(async () => {
            root.render(<MarkdownEditor disabled={false} markdown="111" />);
        });

        const editorElement = container.querySelector(".monaco-editor")!;
        const themes = ["vs", "vs-dark"].filter((theme) =>
            editorElement.classList.contains(theme),
        );
        Vitest.expect(themes).toEqual(["vs-dark"]);
    });

    Vitest.it("uses the light theme when the text around it is dark", async () => {
        container.style.color = "rgb(20, 20, 20)";

        await React.act(async () => {
            root.render(<MarkdownEditor disabled={false} markdown="111" />);
        });

        const editorElement = container.querySelector(".monaco-editor")!;
        const themes = ["vs", "vs-dark"].filter((theme) =>
            editorElement.classList.contains(theme),
        );
        Vitest.expect(themes).toEqual(["vs"]);
    });

    Vitest.it("uses the light theme when the text around it is blue", async () => {
        container.style.color = "rgb(0, 0, 200)";

        await React.act(async () => {
            root.render(<MarkdownEditor disabled={false} markdown="111" />);
        });

        const editorElement = container.querySelector(".monaco-editor")!;
        const themes = ["vs", "vs-dark"].filter((theme) =>
            editorElement.classList.contains(theme),
        );
        Vitest.expect(themes).toEqual(["vs"]);
    });

    Vitest.it("draws its text in the color of the text around it", async () => {
        container.style.color = "rgb(1, 171, 205)";

        await React.act(async () => {
            root.render(<MarkdownEditor disabled={false} markdown="111" />);
        });

        const themeStyles = document.querySelector(".monaco-colors")!;
        Vitest.expect(themeStyles.textContent).toContain("color: #01abcd;");
    });
});
