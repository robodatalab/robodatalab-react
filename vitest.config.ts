import * as VitestConfig from "vitest/config";

export default VitestConfig.defineConfig({
    test: {
        include: ["tests/**/*.test.{ts,tsx}"],
        environment: "happy-dom",
    },
});
