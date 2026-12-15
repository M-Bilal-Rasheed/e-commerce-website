import React from 'react'
import { Link } from 'react-router-dom'

const NotFound = ({ message = "The page you are looking for doesn't exist." }) => {
  return (
    <div className='border-t py-24 flex flex-col items-center text-center gap-4'>
      <p className='prata-regular text-5xl text-gray-800'>404</p>
      <p className='text-gray-500'>{message}</p>
      <Link to='/collection' className='bg-black text-white text-sm px-8 py-3 mt-4'>BROWSE COLLECTION</Link>
    </div>
  )
}

export default NotFound
