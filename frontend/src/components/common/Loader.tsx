import {PulseLoader} from 'react-spinners'
import { useTheme } from 'next-themes'
export default function Loader() {
    const {theme}=useTheme()
    return (
        <PulseLoader
        size={10}
        color={theme==='dark'?'#808BF7':'#6265F1'}
        />
    )
}