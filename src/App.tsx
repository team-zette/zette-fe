import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { AuthProvider } from '@/lib/auth/AuthProvider'
import { ProtectedRoute } from '@/lib/auth/ProtectedRoute'
import { AnalyzingPage } from '@/pages/analyzing/AnalyzingPage'
import { ChecklistPage } from '@/pages/checklist/ChecklistPage'
import { DesignSystemPage } from '@/pages/DesignSystemPage'
import { DocumentsPage } from '@/pages/documents/DocumentsPage'
import { LoginPage } from '@/pages/login/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ReviewPage } from '@/pages/review/ReviewPage'
import SchedulePage from '@/pages/schedule/SchedulePage'
import { GoogleCalendarReturn } from '@/pages/schedule/GoogleCalendarReturn'
import { UploadPage } from '@/pages/upload/UploadPage'
import { MembersPage } from '@/pages/admin/members/MembersPage'
import { StatsPage } from '@/pages/admin/stats/StatsPage'
import { AdminRoute } from '@/pages/admin/AdminRoute'
/**
 * 화면 주소 (기능명세서 ID)
 *  /login                     1.1 로그인
 *  /upload                    2.1 문서 업로드
 *  /upload/:id/analyzing      2.2 분석 진행·실패
 *  /documents/:id/review      3.1·3.2 분석 결과 검토·편집
 *  /checklists                4.1 체크리스트
 *  /schedule                  4.2·4.3 일정
 *  /admin/members             5.1 회원 관리
 *  /admin/stats               5.2 이용·분석 통계
 *  /design-system             디자인 시스템 견본 (개발용)
 *
 */
export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/design-system" element={<DesignSystemPage />} />

          {/* 로그인 사용자 전용 페이지 */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to="/upload" replace />} />
              <Route path="upload" element={<UploadPage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="upload/:documentId/analyzing" element={<AnalyzingPage />} />
              <Route path="documents/:documentId/review" element={<ReviewPage />} />
              <Route path="checklists" element={<ChecklistPage />} />
              <Route path="checklists/:checklistId" element={<ChecklistPage />} />
              <Route path="schedule" element={<SchedulePage />} />
              <Route path="settings/integrations" element={<GoogleCalendarReturn />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="admin" element={<AdminRoute />}>
              <Route element={<AppLayout variant="admin" />}>
                <Route index element={<Navigate to="/admin/stats" replace />} />
                <Route path="stats" element={<StatsPage />} />
                <Route path="members" element={<MembersPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
