import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "@storybook/test";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "./Tooltip";
import { Button } from "../button/Button";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  parameters: {
    docs: {
      description: {
        component:
          "Open: opacity 0→1 + scale(0.97)→1 over 150ms with `--ease-out`. Close: 100ms (asymmetric exit). `transform-origin` scales from the trigger via Radix's `--radix-tooltip-content-transform-origin`. Subsequent tooltips within 300ms skip the animation.",
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className="p-12 flex items-center justify-center gap-3">
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="secondary">Hover me</Button>
      </TooltipTrigger>
      <TooltipContent>Tooltip content</TooltipContent>
    </Tooltip>
  ),
};

export const Sides: Story = {
  render: () => (
    <>
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger asChild>
            <Button variant="secondary">{side}</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>From {side}</TooltipContent>
        </Tooltip>
      ))}
    </>
  ),
};

export const HoverInteraction: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="secondary">Trigger</Button>
      </TooltipTrigger>
      <TooltipContent>I appeared</TooltipContent>
    </Tooltip>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /trigger/i });
    await userEvent.hover(trigger);
    await waitFor(
      async () => {
        await expect(
          document.body.querySelector("[role='tooltip']"),
        ).toBeInTheDocument();
      },
      { timeout: 1000 },
    );
  },
};
