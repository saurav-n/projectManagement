import Image from "next/image"
import logo from '../../../public/assets/logo.jpg'


export default function Logo() {
  return (
    <Image
    src={logo}
    alt="Logo"
    width={40}
    height={20}
    />
  )
}