import { HashRouter, Route, Routes } from 'react-router-dom';
import Landing from './pages/Landing';
import Editor from './pages/Editor';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/editor" element={<Editor />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </HashRouter>
  );
}
