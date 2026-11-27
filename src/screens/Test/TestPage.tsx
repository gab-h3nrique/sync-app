import React, { Component, useState} from 'react'
import Page from '../../components/layout/Page';
import { useNavigate } from 'react-router';

export default function TestPage() {

  const [count, setCount] = useState(0)

  const navigate = useNavigate()

  return (

    <Page className="w-full h-full bg-black text-white flex flex-col justify-center items-center">

      teste page

      <button className="" onClick={() => navigate('/')}>teste</button>

    </Page>

  )
}
