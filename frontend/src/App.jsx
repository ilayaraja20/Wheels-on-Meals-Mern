import {Routes,Route} from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/UserLogin';
import Register from './pages/UserRegister';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Restaurants from "./pages/Restaurants";
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import RestaurantDetails from './pages/RestaurantDetails';
import ProtectedRoute from './components/ProductedRoute';

function App () {
  return (
  <>
    <Routes>
      <Route path='/' element={<Home />} />
      <Route path='/login' element={<Login />} />
      <Route path='/register' element={<Register />} />
      <Route path='/forgot-password' element={<ForgotPassword/>} />
      <Route path='/reset-password' element={<ResetPassword/>} />
      <Route path="/restaurants" element={<Restaurants />} />
      <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={["admin"]}> <AdminDashboard/> </ProtectedRoute> } />
      <Route path='/owner-dashboard' element={<ProtectedRoute allowedRoles={['owner']}><OwnerDashboard/></ProtectedRoute>} />
      <Route 
      path='/user-dashboard' 
      element={<ProtectedRoute allowedRoles={['user']}>
        <UserDashboard/>
        </ProtectedRoute>}/>
      <Route 
      path='/user-dashboard/:id' 
      element={<ProtectedRoute allowedRoles={['user']}>
        <UserDashboard/>
        </ProtectedRoute>}/>
      <Route 
      path='/restaurants/:id' 
      element={
        <ProtectedRoute allowedRoles={["user","owner","admin"]}>
         <RestaurantDetails/>
        </ProtectedRoute>
      }/> 
    </Routes>
  </>
  );
}
export default App;