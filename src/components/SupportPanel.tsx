import { Dialog } from './Dialog.tsx'

export function SupportPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="You deserve support">
      <p>Whatever you are feeling, you do not have to carry it alone. You can call your doctor at any time.</p>
      <h3>Postpartum Support International</h3>
      <p>
        Help finding support near you:{' '}
        <a href="https://www.postpartum.net" target="_blank" rel="noreferrer">postpartum.net</a>
      </p>
      <h3>In the US</h3>
      <p>
        National Maternal Mental Health Hotline, <span className="nowrap">1-833-852-6262</span>.{' '}
        <a href="tel:+18338526262">Call</a> or <a href="sms:+18338526262">text</a>.
      </p>
      <p>
        In an emergency, call <a href="tel:911">911</a> or <a href="tel:988">988</a>.
      </p>
      <h3>Outside the US</h3>
      <p>In an emergency, call your local emergency number.</p>
      <button type="button" className="main-button" onClick={onClose}>Close</button>
    </Dialog>
  )
}
