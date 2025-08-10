import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import CreatePage from './features/builder/CreatePage';
import PreviewPage from './features/preview/PreviewPage';
import MyFormsPage from './features/myforms/MyFormsPage';
import ResponsesPage from './features/responses/ResponsesPage'; // ✅ import

export default function App() {
  return (
    <BrowserRouter>
      <nav style={{ padding: '10px', background: '#eee' }}>
        <Link to="/create" style={{ marginRight: '10px' }}>Create</Link>
        <Link to="/preview" style={{ marginRight: '10px' }}>Preview</Link>
        <Link to="/myforms" style={{ marginRight: '10px' }}>My Forms</Link>
      </nav>
      <Routes>
        <Route path="/create" element={<CreatePage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="/myforms" element={<MyFormsPage />} />
        <Route path="/responses/:formId" element={<ResponsesPage />} /> {/* ✅ new */}
      </Routes>
    </BrowserRouter>
  );
}
