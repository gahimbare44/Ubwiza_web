
import twizere from '/images/logo_mubleco.png'
import inovia from '/images/inovia.png'
import "../../styles/app/welcome/login.css"
import { InputText } from 'primereact/inputtext';
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";
import { Button } from "primereact/button";
import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import Loading from "../../components/app/Loading";
import fetchApi from "../../helpers/fetchApi";
import { setUserAction } from "../../store/actions/userActions";
import { useNavigate } from "react-router";
import getDeviceInfo from "../../utils/getDeviceInfo";
import { Link } from "react-router-dom";
import { setBreadCrumbItemsAction,setToastAction,} from "../../store/actions/appActions";


export default function LoginPage() {
    const [data, handleChange] = useForm({
        EMAIL: '',
        PASSWORD: ''
    })
    const [loading, setLoading] = useState(false)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { hasError, getError, setErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(data, {
        EMAIL: {
            required: true,
            email: true
        },
        PASSWORD: {
            required: true
        },
    }, {
        EMAIL: {
            required: "Ce champ est obligatoire",
            email: "Email invalide"
        },
        PASSWORD: {
            required: "Ce champ est obligatoire"
        },
    })
    document.title = "Inoviatech"
    const handleSubmit = async (e) => {
        try {
            e.preventDefault()
            if (!isValidate()) return false
            setLoading(true)
            setErrors({})
            const form = new FormData()
            const deviceInfo = getDeviceInfo()
            form.append("EMAIL", data.EMAIL)
            form.append("PASSWORD", data.PASSWORD)
            form.append("deviceInfo", JSON.stringify(deviceInfo))
            const res = await fetchApi("/administration/auth/login", {
                method: 'POST',
                body: form
            })
            const user = res.result
            dispatch(setUserAction(user))
            localStorage.setItem('user', JSON.stringify(user))
            navigate("/")
            dispatch(setToastAction({ severity: 'success', summary: "Vous êtes connecté", detail: "Vos identifiants sont corrects", life: 3000, position: 'top-left' }))
        } catch (error) {
            console.log(error)
            if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
                setErrors(error.result)
            } else if (error.httpStatus == "NOT_FOUND") {
                dispatch(setToastAction({ severity: 'error', summary: 'Identifiants incorrect', detail: "Vérifier votre email ou mot de passe", life: 3000 }));
            } else {
                dispatch(setToastAction({ severity: 'error', summary: "Erreur du système", detail: "Erreur du système, réessayez plus tard", life: 3000 }));
            }
        } finally {
            setLoading(false)
        }
    }

    const [visiblePassowrd, setVisiblePassword] = useState(false)
    const styles = `
    body {
              overflow-y: scroll !important
    }
    `

    return (
        <>
            <style>{styles}</style>
            {loading && <Loading />}
            <div className="" style={{ backgroundColor: '#eff3f8red', fontFamily: 'Poppins, sans-serif' }} >
                <div className="container">
                    <div className="d-flex justify-content-center">
                        <div className="w-50 d-flex justify-content-center bg-white flex-column relative py-6 form_left rounded">
                            <div className="align-self-center w-75 d-flex align-items-center flex-column form_left_container">
                                <div className="cedina-logo d-flex align-items-center">
                                    <div className="logo_container"style={{ height: '100px', width: '300px',borderRadius:'10px' }}>
                                        <img src={twizere} alt="cedina burundi"
                                        // className="w-100 h-100 object-fit-cover d-block m-auto"
                                        style={{borderRadius:'10px'}}
                                          />
                                    </div>
                                    {/* <div className="block ml-2">
                                        <h5 className="mb-1">MUBLECO</h5>
                                        <div className="text-muted text-sm" style={{ fontSize: 12 }}> Commerce générale</div>
                                    </div> */}
                                </div>
                                <form action="" method="POST" className="form w-100" onSubmit={handleSubmit}>
                                   
                                    <div className="form-group w-100">
                                        <label htmlFor="EMAIL" className="label mb-1">Email</label>
                                        <div className="col-sm">
                                            <InputText type="text" placeholder="Ecrire votre email" id="EMAIL" name="EMAIL" value={data.EMAIL} onChange={handleChange} onBlur={checkFieldData} className={`w-100 is-invalid ${hasError('EMAIL') ? 'p-invalid' : ''}`} />
                                            <div className="invalid-feedback" style={{ minHeight: 0, display: 'block' }}>
                                                {hasError('EMAIL') ? getError('EMAIL') : ""}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="form-group w-100 mt-3">
                                        <label htmlFor="PASSWORD" className="label mb-1">Mot de passe </label>
                                        <div className="col-sm">
                                            <span className="p-input-icon-right w-100">
                                                <InputText type={visiblePassowrd ? "text" : "PASSWORD"} placeholder="Ecrire le mot de passe" id="PASSWORD" name="PASSWORD" value={data.PASSWORD} onChange={handleChange} onBlur={checkFieldData} className={`w-100 is-invalid ${hasError('PASSWORD') ? 'p-invalid' : ''}`} />
                                                {!visiblePassowrd ? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye cursor-pointer" viewBox="0 0 16 16" onClick={() => setVisiblePassword(b => !b)}>
                                                    <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z" />
                                                    <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z" />
                                                </svg> :
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-eye-slash cursor-pointer" viewBox="0 0 16 16" onClick={() => setVisiblePassword(b => !b)}>
                                                        <path d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7.028 7.028 0 0 0-2.79.588l.77.771A5.944 5.944 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.134 13.134 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755-.165.165-.337.328-.517.486l.708.709z" />
                                                        <path d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829l.822.822zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829z" />
                                                        <path d="M3.35 5.47c-.18.16-.353.322-.518.487A13.134 13.134 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7.029 7.029 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12-.708.708z" />
                                                    </svg>}
                                            </span>
                                            <div className="invalid-feedback" style={{ minHeight: 0, display: 'block' }}>
                                                {hasError('PASSWORD') ? getError('PASSWORD') : ""}
                                            </div>
                                        </div>
                                    </div>
                                    {/* <a href="/forgetpwd" ></a>
                                    <Link to={"/reset_password"} className="d-block text-decoration-none my-3 text-right">
                                       
                                        Mot de passe oublié
                                    </Link> */}
                                    <Button label='Se connecter' className="w-100 mt-5" disabled={!isValidate()} loading={loading} />
                                </form>
                                
                                <span className="cedina-logo d-flex align-items-center" style={{ fontSize: '12px', marginTop: '15%' }}>
                                    <div className="logo_container" style={{ height: '80px', width: '100px' }}>
                                        <img src={inovia} alt="bon_samartin" />
                                    </div>
                                    <div className="block ">
                                        <h5 className="mb-1" style={{ fontSize: 12 }}>Developed by</h5>
                                        <div className="text-muted1 text-sm1" style={{ fontSize: '8px' }}>
                                            <Link to={"https://inoviatech.com"} className="text-decoration-none" style={{ color: 'chocolate' }}>
                                            Inovia technology
                                            </Link>
                                        </div>
                                    </div>
                                </span>
                            </div>
                        </div>
                        {/* <div className="cedina-collage w-50 d-flex align-items-center justify-content-center" style={{ borderLeftWidth: 0.5, borderLeftColor: '#c4c4c4' }}>
                            <img src={cedina} alt="cedina collage" 
                            className="w-100 h-100 " 
                            />
                        </div> */}
                    </div>
                </div>
            </div>
        </>
    )
}