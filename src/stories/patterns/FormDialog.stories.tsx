import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter, DialogClose,
} from "@/components/ui/dialog/Dialog";
import { Button } from "@/components/ui/button/Button";
import { Card, CardTitle, CardDescription } from "@/components/ui/card/Card";

const meta = {
  title: "Patterns/Form Dialog",
  parameters: {
    docs: {
      description: {
        component:
          "Composition example: an interactive Card opens a Dialog containing a form. Demonstrates how Button, Card, and Dialog combine without extra glue code.",
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Card interactive className="max-w-sm cursor-pointer">
          <CardTitle>Invite teammate</CardTitle>
          <CardDescription>Click to open the invite form.</CardDescription>
        </Card>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite teammate</DialogTitle>
          <DialogDescription>They'll get an email with a join link.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => { e.preventDefault(); }}
          className="flex flex-col gap-3"
        >
          <label className="text-sm">
            Email
            <input
              type="email"
              required
              className="mt-1 block w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="name@example.com"
            />
          </label>
        </form>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
          <Button>Send invite</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
