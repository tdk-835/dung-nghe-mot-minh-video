import { Composition, registerRoot } from 'remotion';
import { Chuong } from './Chuong.jsx';

registerRoot(() => (
  <Composition id="Chuong" component={Chuong} width={1920} height={1080} fps={30}
    durationInFrames={30} defaultProps={{ so: 30 }}
    calculateMetadata={({ props }) => ({ durationInFrames: props.so })} />
));
