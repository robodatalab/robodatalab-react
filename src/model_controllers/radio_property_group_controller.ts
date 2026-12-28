import * as PanelActionExecutor from "../view_controllers/panel_action_executor";

export interface Activatable {
    activate(): void;
    deactivate(): void;
}

class ActivatableGroup {
    readonly members = new Map<string, Activatable>();
    readonly panelActionExecutor =
        new PanelActionExecutor.PanelActionExecutor();
}

/**
 * Keeps at most one component of a group active: activating one deactivates the
 * others.
 *
 * ```tsx
 * import RadioPropertyGroupController from "robodatalab-react/radio_property_group_controller";
 *
 * function Tool({ id }: { id: string }) {
 *     const [isActive, setActive] = React.useState(false);
 *     React.useEffect(() => {
 *         RadioPropertyGroupController.registerActivatable("tools", id, {
 *             activate: () => setActive(true),
 *             deactivate: () => setActive(false),
 *         });
 *         return () =>
 *             RadioPropertyGroupController.unregisterActivatable("tools", id);
 *     }, [id]);
 *     return <span>{isActive ? "active" : "inactive"}</span>;
 * }
 *
 * RadioPropertyGroupController.activate("tools", "brush");
 * ```
 *
 * `activate` can be called before the component is registered: it waits up to two
 * seconds for it.
 */
export default class RadioPropertyGroupController {
    private static instance: RadioPropertyGroupController | null = null;
    private groups: Map<string, ActivatableGroup> = new Map<
        string,
        ActivatableGroup
    >();

    private constructor() {}

    private static getInstance(): RadioPropertyGroupController {
        if (RadioPropertyGroupController.instance === null) {
            RadioPropertyGroupController.instance =
                new RadioPropertyGroupController();
        }
        return RadioPropertyGroupController.instance;
    }

    private tryAddGroup(groupId: string): ActivatableGroup {
        let group = this.groups.get(groupId) ?? null;
        if (group === null) {
            group = new ActivatableGroup();
            this.groups.set(groupId, group);
        }

        return group;
    }

    static registerActivatable(
        groupId: string,
        componentId: string,
        i: Activatable,
    ): void {
        const radioPropertyGroupController =
            RadioPropertyGroupController.getInstance();
        const group = radioPropertyGroupController.tryAddGroup(groupId);
        group.members.set(componentId, i);
    }

    static unregisterActivatable(groupId: string, componentId: string): void {
        const radioPropertyGroupController =
            RadioPropertyGroupController.getInstance();
        const group = radioPropertyGroupController.tryAddGroup(groupId);
        group.members.delete(componentId);
    }

    static activate(groupId: string, componentId: string): void {
        const radioPropertyGroupController =
            RadioPropertyGroupController.getInstance();
        const group = radioPropertyGroupController.tryAddGroup(groupId);

        group.panelActionExecutor.execute(
            () => {
                const activated = group.members.get(componentId) ?? null;
                return activated;
            },
            (activated) => {
                const registered = group.members.values();
                const members = Array.from(registered);
                const deactivated = members.filter(
                    (member) => member !== activated,
                );
                for (const member of deactivated) {
                    member.deactivate();
                }
                activated.activate();
            },
        );
    }
}
