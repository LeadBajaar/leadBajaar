import { Panel, Toggle } from '@/components/ds'

/** Whether chats on the number are kept in the inbox. */
export function SaveChats({ on, saving, onChange }: { on: boolean; saving: boolean; onChange: (next: boolean) => void }) {
  return (
    <Panel title="Chats">
      <div className="space-y-2 p-4">
        <Toggle label="Save chats to the inbox" checked={on} disabled={saving} onCheckedChange={onChange} />
        <p className="text-sm text-text-secondary">
          {on ? 'Messages on this number are saved:' : 'New messages are not saved:'}
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-text-secondary">
          {(on
            ? ['Chats show in the Evolution Inbox.', 'A new number becomes a lead.', 'The chatbot and "No reply" workflows work.']
            : [
                'Old chats stay in the inbox.',
                'Unknown numbers do not become leads.',
                'The chatbot does not reply, and "No reply" workflows skip this number.',
                'A reply from an existing lead still reaches your workflows.',
              ]
          ).map((line) => <li key={line}>{line}</li>)}
        </ul>
      </div>
    </Panel>
  )
}
