import { Check, LockKeyhole, MousePointer2, ScanLine } from 'lucide-react';
import { publicAsset } from '../lib/publicAsset';
import FitMannequin from './FitMannequin';

// The reference stays still. The two anonymous mannequin states share the
// same projection so the change in the draft can be compared in place.
export default function ReferenceCover({ en, started }: { en: boolean; started: boolean }) {
  return (
    <span className="preview-scene fit-scene">
      <span className="fit-views">
        <span className="fit-reference">
          <small>{en ? 'Reference' : '参考照'}</small>
          <img loading="lazy" src={publicAsset('images/cases/davis-reference.webp')} alt="" />
        </span>
        <span className="fit-model">
          <small>{en ? 'Model' : '当前模型'}</small>
          <span className="fit-before">
            <FitMannequin shoulders={false} head={false} arms={false} focus="shoulders" />
          </span>
          {started && <span className="fit-after">
            <FitMannequin shoulders head={false} arms={false} focus="shoulders" />
          </span>}
          <span className="fit-measure" />
          {started && <span className="fit-scan" />}
        </span>
      </span>
      <span className="fit-panel">
        <span className="fit-prompt">{en ? 'Match the build in this photo.' : '按这张参考照校正模型身形。'}</span>
        <span className="fit-caption"><ScanLine />{en ? 'Proportion check' : '体型评估'}</span>
        <span className="fit-row fit-width">
          <span className="fit-check"><Check className="fit-choice" /></span>
          {en ? 'Shoulders' : '肩宽'}<b>+10%</b>
        </span>
        <span className="fit-row fit-arms">
          <LockKeyhole />{en ? 'Forearms' : '前臂'}<small>{en ? 'Keep edit' : '保留手调'}</small>
        </span>
        <span className="fit-row fit-legs">
          <span className="fit-unknown">?</span>{en ? 'Thighs' : '腿围'}<small>{en ? 'Obscured' : '遮挡待复核'}</small>
        </span>
        <span className="preview-action">
          {en ? 'Apply 1 to draft' : '将 1 项带入草稿'}
          {started && <MousePointer2 className="preview-pointer" />}
        </span>
        {started && <span className="preview-saved"><Check />{en ? 'Draft · Shoulders only' : '草稿仅更新了肩宽'}</span>}
      </span>
    </span>
  );
}
