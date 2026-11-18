import { createContext, useContext } from 'react'
export const ModoTecnicoContext = createContext(false)
export const useModoTecnico = () => useContext(ModoTecnicoContext)
