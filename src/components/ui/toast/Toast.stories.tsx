import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "@storybook/test";
import { Toaster } from "./Toaster";
import { toast } from "./toast";
import { Button } from "../button/Button";

const meta = {
  title: "Components/Toast",
  component: Toaster,
  parameters: {
    docs: {
      description: {
        component:
          "Wraps Sonner. Springs on drag, velocity-based swipe dismissal, transitions (not keyframes) for stacking so toasts retarget smoothly when added rapidly. We provide theme/token wiring; Sonner provides every motion behavior.",
      },
    },
  },
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  render: () => <Button onClick={() => toast.success("Saved")}>Trigger success</Button>,
};

export const Error: Story = {
  render: () => <Button onClick={() => toast.error("Could not save")}>Trigger error</Button>,
};

export const PromiseToast: Story = {
  name: "Promise",
  render: () => (
    <Button
      onClick={() =>
        toast.promise(
          new globalThis.Promise<{ name: string }>((res) =>
            setTimeout(() => res({ name: "Project" }), 800),
          ),
          {
            loading: "Saving…",
            success: (d: { name: string }) => `${d.name} saved`,
            error: "Save failed",
          },
        )
      }
    >
      Trigger promise
    </Button>
  ),
};

export const TriggerInteraction: Story = {
  render: () => <Button onClick={() => toast("Hi from interaction test")}>Show toast</Button>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: /show toast/i }));
    await waitFor(async () => {
      await expect(
        within(document.body).getByText(/hi from interaction test/i),
      ).toBeInTheDocument();
    });
  },
};
