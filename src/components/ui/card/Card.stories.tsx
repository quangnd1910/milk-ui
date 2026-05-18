import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardHeader, CardTitle, CardDescription, CardBody, CardFooter } from "./Card";
import { Button } from "../button/Button";

const meta = {
  title: "Components/Card",
  component: Card,
  parameters: {
    docs: {
      description: {
        component:
          "Static container. When `interactive`, a subtle lift on hover (`-translate-y-0.5` + shadow swap, 200ms) and a 0.99 press scale signal it's clickable. Hover effects are gated behind `@media (hover: hover) and (pointer: fine)`.",
      },
    },
  },
  argTypes: {
    padding: { control: "select", options: ["sm", "md", "lg"] },
    interactive: { control: "boolean" },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardHeader>
        <CardTitle>Onboarding</CardTitle>
        <CardDescription>Finish setting up your workspace.</CardDescription>
      </CardHeader>
      <CardBody>
        Two short steps. Should take less than a minute.
      </CardBody>
      <CardFooter>
        <Button variant="ghost">Later</Button>
        <Button>Continue</Button>
      </CardFooter>
    </Card>
  ),
};

export const Interactive: Story = {
  args: { interactive: true },
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <CardTitle>Clickable card</CardTitle>
      <CardDescription>Hover and press me.</CardDescription>
    </Card>
  ),
};

export const Paddings: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-3">
      <Card padding="sm">sm</Card>
      <Card padding="md">md</Card>
      <Card padding="lg">lg</Card>
    </div>
  ),
};
