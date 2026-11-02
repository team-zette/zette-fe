import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="grid h-full place-items-center p-8 text-center">
      <div>
        <p className="type-heading-26">찾는 페이지가 없어요</p>
        <p className="mt-2 type-body-14 text-ink-2">주소가 바뀌었거나 삭제된 페이지예요.</p>
        <Link to="/upload" className="mt-4 inline-block type-button-md text-brand underline">
          문서 올리기로 가기
        </Link>
      </div>
    </div>
  )
}
