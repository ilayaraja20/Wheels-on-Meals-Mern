import Navbar  from "../components/Navbar";
import Hero from '../components/Hero';
import Services from '../components/Services';
import Restaurant from '../components/Restaurant'
import Footer from '../components/Footer';
function Home () {
    return (
        <>
        <Navbar/>
        <Hero /> 
        <Services />
        <Restaurant />
        <Footer/>
        </>
    );
}
export default Home;