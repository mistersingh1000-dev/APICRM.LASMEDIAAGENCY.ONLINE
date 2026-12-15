import { Card, Input, Textarea, Select, Button, Flash, PageHeader } from "@/components/ui";
import { createTemplate } from "../../actions";

export default async function NewTemplatePage(props: PageProps<"/app/templates/new">) {
  const sp = await props.searchParams;
  return (
    <>
      <PageHeader title="New template" desc="Meta 24-48 ghante mein approve/reject karta hai (aksar kuch minute)" />
      <Flash error={sp.error} />
      <Card className="max-w-2xl">
        <form action={createTemplate} className="space-y-4">
          <Input name="name" label="Template name" placeholder="diwali_offer_2026" required hint="Sirf small letters, numbers aur _" />
          <div className="grid grid-cols-2 gap-4">
            <Select name="category" label="Category" defaultValue="MARKETING">
              <option value="MARKETING">Marketing</option>
              <option value="UTILITY">Utility</option>
            </Select>
            <Select name="language" label="Language" defaultValue="en">
              <option value="en">English</option>
              <option value="en_US">English (US)</option>
              <option value="hi">Hindi</option>
              <option value="pa">Punjabi</option>
            </Select>
          </div>
          <Input name="header" label="Header text (optional)" maxLength={60} />
          <Textarea name="body" label="Message body" rows={6} required maxLength={1024}
            placeholder={"Namaste {{1}}! Diwali par sab products par {{2}} off. Aaj hi order karein."}
            hint="Variables ke liye {{1}}, {{2}} ... likhein" />
          <Input name="example" label="Variables ke example" placeholder="Rahul | 20%" hint="| se alag karein. Meta approval ke liye zaroori." />
          <Input name="footer" label="Footer (optional)" placeholder="Reply STOP to unsubscribe" maxLength={60} />
          <Button type="submit">Submit to Meta</Button>
        </form>
      </Card>
    </>
  );
}
