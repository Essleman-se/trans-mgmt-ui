import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
/** Legacy route: forwards to /book?session_id=… on the Payment & Confirm step. */
const BookingSuccessPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    navigate(query ? `/book?${query}` : '/book', { replace: true });
  }, [navigate, searchParams]);

  return null;
};

export default BookingSuccessPage;
