import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, fn } from "@storybook/test";
import { Button } from "./Button";

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          "Press feedback uses `scale(0.96)` over 160ms with `--ease-out` (interruptible CSS transition). Hover is gated behind `@media (hover: hover) and (pointer: fine)` to avoid false positives on touch.",
      },
    },
  },
  argTypes: {
    variant: { control: "select", options: ["default", "secondary", "ghost", "destructive"] },
    size:    { control: "select", options: ["sm", "md", "lg"] },
    shape:   { control: "select", options: ["rounded", "pill"] },
    loading: { control: "boolean" },
  },
  args: { children: "Continue", onClick: fn() },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Secondary: Story = { args: { variant: "secondary" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Destructive: Story = { args: { variant: "destructive", children: "Delete" } };

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="sm">Small</Button>
      <Button {...args} size="md">Medium</Button>
      <Button {...args} size="lg">Large</Button>
    </div>
  ),
};

export const Pill: Story = { args: { shape: "pill", children: "Pill button" } };
export const Loading: Story = { args: { loading: true, children: "Saving…" } };

export const ClickInteraction: Story = {
  args: { children: "Click me" },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole("button", { name: /click me/i });
    await userEvent.click(btn);
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
