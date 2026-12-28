import * as Vitest from "vitest";

import RadioPropertyGroupController from "../../src/model_controllers/radio_property_group_controller";

Vitest.describe("RadioPropertyGroupController", () => {
    Vitest.beforeEach(() => {
        Vitest.vi.useFakeTimers();
    });

    Vitest.afterEach(() => {
        Vitest.vi.useRealTimers();
        RadioPropertyGroupController.unregisterActivatable(
            "editors",
            "first",
        );
        RadioPropertyGroupController.unregisterActivatable(
            "editors",
            "second",
        );
        RadioPropertyGroupController.unregisterActivatable(
            "tabs",
            "first",
        );
    });

    Vitest.describe("activate", () => {
        Vitest.it(
            "activates components of two groups asked for one after the other",
            () => {
                const calls: string[] = [];
                RadioPropertyGroupController.registerActivatable(
                    "editors",
                    "first",
                    {
                        activate: () => {
                            calls.push("editor activated");
                        },
                        deactivate: () => undefined,
                    },
                );
                RadioPropertyGroupController.registerActivatable(
                    "tabs",
                    "first",
                    {
                        activate: () => {
                            calls.push("tab activated");
                        },
                        deactivate: () => undefined,
                    },
                );

                RadioPropertyGroupController.activate("editors", "first");
                RadioPropertyGroupController.activate("tabs", "first");
                Vitest.vi.advanceTimersByTime(5000);

                Vitest.expect(calls).toEqual([
                    "editor activated",
                    "tab activated",
                ]);
            },
        );

        Vitest.it(
            "deactivates the other components of the group, then activates the component",
            () => {
                const calls: string[] = [];
                const first = {
                    activate: () => {
                        calls.push("first activated");
                    },
                    deactivate: () => {
                        calls.push("first deactivated");
                    },
                };
                const second = {
                    activate: () => {
                        calls.push("second activated");
                    },
                    deactivate: () => {
                        calls.push("second deactivated");
                    },
                };
                RadioPropertyGroupController.registerActivatable(
                    "editors",
                    "first",
                    first,
                );
                RadioPropertyGroupController.registerActivatable(
                    "editors",
                    "second",
                    second,
                );

                RadioPropertyGroupController.activate(
                    "editors",
                    "second",
                );
                Vitest.vi.advanceTimersByTime(5000);

                Vitest.expect(calls).toEqual([
                    "first deactivated",
                    "second activated",
                ]);
            },
        );

        Vitest.it("leaves the components of other groups alone", () => {
            const calls: string[] = [];
            const firstEditor = {
                activate: () => {
                    calls.push("first editor activated");
                },
                deactivate: () => {
                    calls.push("first editor deactivated");
                },
            };
            const firstTab = {
                activate: () => {
                    calls.push("first tab activated");
                },
                deactivate: () => {
                    calls.push("first tab deactivated");
                },
            };
            RadioPropertyGroupController.registerActivatable(
                "editors",
                "first",
                firstEditor,
            );
            RadioPropertyGroupController.registerActivatable(
                "tabs",
                "first",
                firstTab,
            );

            RadioPropertyGroupController.activate(
                "editors",
                "first",
            );
            Vitest.vi.advanceTimersByTime(5000);

            Vitest.expect(calls).toEqual(["first editor activated"]);
        });

        Vitest.it(
            "activates a component registered after it was asked for",
            () => {
                const calls: string[] = [];
                const first = {
                    activate: () => {
                        calls.push("first activated");
                    },
                    deactivate: () => {
                        calls.push("first deactivated");
                    },
                };

                RadioPropertyGroupController.activate(
                    "editors",
                    "first",
                );
                Vitest.vi.advanceTimersByTime(500);
                RadioPropertyGroupController.registerActivatable(
                    "editors",
                    "first",
                    first,
                );
                Vitest.vi.advanceTimersByTime(5000);

                Vitest.expect(calls).toEqual(["first activated"]);
            },
        );

        Vitest.it("does not deactivate an unregistered component", () => {
            const calls: string[] = [];
            const first = {
                activate: () => {
                    calls.push("first activated");
                },
                deactivate: () => {
                    calls.push("first deactivated");
                },
            };
            const second = {
                activate: () => {
                    calls.push("second activated");
                },
                deactivate: () => {
                    calls.push("second deactivated");
                },
            };
            RadioPropertyGroupController.registerActivatable(
                "editors",
                "first",
                first,
            );
            RadioPropertyGroupController.registerActivatable(
                "editors",
                "second",
                second,
            );
            RadioPropertyGroupController.unregisterActivatable(
                "editors",
                "first",
            );

            RadioPropertyGroupController.activate(
                "editors",
                "second",
            );
            Vitest.vi.advanceTimersByTime(5000);

            Vitest.expect(calls).toEqual(["second activated"]);
        });
    });
});
