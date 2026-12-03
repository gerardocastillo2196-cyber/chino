import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { NewGroup } from './pages/NewGroup';
import { SociaInfo } from './pages/SociaInfo';
import { GroupsList } from './pages/GroupsList';
import { Part1Intro } from './pages/Part1Intro';
import { Part1Form } from './pages/Part1Form';
import { Part2Intro } from './pages/Part2Intro';
import { Part21 } from './pages/Part21';
import { Part22 } from './pages/Part22';
import { Part23 } from './pages/Part23';
import { Part24 } from './pages/Part24';
import { Part25 } from './pages/Part25';
import { Part26 } from './pages/Part26';
import { BusinessConfirmation } from './pages/BusinessConfirmation';
import { SociaDecision } from './pages/SociaDecision';
import { SociaFinalization } from './pages/SociaFinalization';
import { Summary } from './pages/Summary';
import { Confirmation } from './pages/Confirmation';
import { GroupDetail } from './pages/GroupDetail';
import { SociaDetail } from './pages/SociaDetail';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'new-group', Component: NewGroup },
      { path: 'groups', Component: GroupsList },
      { path: 'groups/:id', Component: GroupDetail },
      { path: 'socias/:id', Component: SociaDetail },
      { path: 'form/socia-info', Component: SociaInfo },
      { path: 'form/part1-intro', Component: Part1Intro },
      { path: 'form/part1', Component: Part1Form },
      { path: 'form/part2-intro', Component: Part2Intro },
      { path: 'form/part2-1', Component: Part21 },
      { path: 'form/part2-2', Component: Part22 },
      { path: 'form/part2-3', Component: Part23 },
      { path: 'form/part2-4', Component: Part24 },
      { path: 'form/part2-5', Component: Part25 },
      { path: 'form/part2-6', Component: Part26 },
      { path: 'form/business-confirmation', Component: BusinessConfirmation },
      { path: 'form/socia-decision', Component: SociaDecision },
      { path: 'form/socia-finalization', Component: SociaFinalization },
      { path: 'form/summary', Component: Summary },
      { path: 'form/confirmation', Component: Confirmation },
    ],
  },
]);