import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "@storybook/test";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./Tabs";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component:
          "Indicator animates via Motion `layoutId` over 180ms with `--ease-in-out` (on-screen movement). Content swaps via opacity-only 150ms. Drastically reduced timing because tabs are clicked tens of times per session — short and snappy is the right scale.",
      },
    },
  },
  argTypes: {
    crispActiveText: { control: "boolean" },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

const sampleTabs = (
  <>
    <TabsList>
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="activity">Activity</TabsTrigger>
      <TabsTrigger value="settings">Settings</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">Overview panel.</TabsContent>
    <TabsContent value="activity">Activity panel.</TabsContent>
    <TabsContent value="settings">Settings panel.</TabsContent>
  </>
);

export const Default: Story = {
  render: (args) => <Tabs defaultValue="overview" {...args}>{sampleTabs}</Tabs>,
};

export const WithCrispActiveText: Story = {
  args: { crispActiveText: true },
  render: (args) => <Tabs defaultValue="overview" {...args}>{sampleTabs}</Tabs>,
};

export const SwitchInteraction: Story = {
  render: () => <Tabs defaultValue="overview">{sampleTabs}</Tabs>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("tab", { name: /activity/i }));
    await expect(canvas.getByText("Activity panel.")).toBeInTheDocument();
  },
};
