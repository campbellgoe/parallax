"use client";
import { useCallback, useEffect, useRef, useState } from "react";
type Point3D = { x: number; y: number; z:number;}
type PlantType = (Point3D & { segments: Point3D[] })
const width = 1080
const height = 900
const PERSPECTIVE = width * 0.5; // The field of view of our 3D scene
const PROJECTION_CENTER_X = width / 2; // x center of the canvas
const PROJECTION_CENTER_Y = height / 2; // y center of the canvas
export default function Home() {
  
  const [offset, setOffset] = useState({ x: 0, y: 0, z: 0})
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const plants = useRef<PlantType[]>([])
  const createPlant = useCallback((x: number, y: number, z:number = 0) => {
    plants.current.push({
      x,
      y,
      z, 
      segments: [{
        x,
        y: y - 10,
        z
      }]
    })
  }, [])
  const update = (canvas: HTMLCanvasElement) => {
    return {
      plants: plants.current.map(({ x, y, z, segments }) => {
        const lastSegment = segments.at(-1)
        let xs = x
        let ys = y
        let zs = z
        if (lastSegment) {
          const { x: tx, y: ty, z: tz } = lastSegment;
          xs = tx
          ys = ty
          zs = tz
        }
        return {
          x,
          y,
          z,
          segments: [
            ...segments,
            {
              x: xs+(Math.random() - 0.5) * 3,
              y: ys - 3,
              z: zs+Math.random()*0.1-0.05,
            }
          ]
        }
      })
    }
  }
  // mouse: {
  //   x: 0.5,
  //   y: 0.5,
  //   globalOffset: {
  //     x: 0,
  //     y: 0
  //   },
  //   containerOffset: {
  //     x: 0,
  //     y: 0
  //   }
  // }
  // }
   const project = (x:number,y:number, z:number)  => {
    // The scaleProjected will store the scale of the element based on its distance from the 'camera'
    const scaleProjected = PERSPECTIVE / (PERSPECTIVE + z);
    // The xProjected is the x position on the 2D world
    const xProjected = (x * scaleProjected) + PROJECTION_CENTER_X;
    // The yProjected is the y position on the 2D world
    const yProjected = (y * scaleProjected) + PROJECTION_CENTER_Y;
    return [xProjected, yProjected]
  }
  const drawPlants = (ctx: CanvasRenderingContext2D, plants: PlantType[]) => {
    ctx.beginPath()
    ctx.strokeStyle = 'green'
    ctx.lineWidth = 3
    plants.forEach(({ x, y, z = 0, segments }) => {
      
      const [xP, yP] = project(x, y, z)
      ctx.moveTo(xP+offset.x, yP+offset.y)
      segments.forEach(({ x: segmentX, y: segmentY }) => {
        ctx.lineTo(xP+segmentX+offset.x, yP+segmentY+offset.y)
      })
    })
    ctx.stroke()
    ctx.closePath()
  }
  const render = (ctx: CanvasRenderingContext2D, data: any) => {
    ctx.fillStyle = '#223344';
    ctx.fillRect(0,0,1080, 900)
    const { plants } = data
    drawPlants(ctx, plants)
  }
  const [looping, setLooping] = useState(false)
  useEffect(() => {

    const canvas = canvasRef.current
    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx) {
        const loop = () => {
          const data = update(canvas)
          plants.current = data.plants
          //console.log("update")
          render(ctx, data)
          //console.log("render", data)
          if (looping) requestAnimationFrame(loop)
        }
        if (looping) requestAnimationFrame(loop)
      }
    }
  }, [looping])
  return (
    <div>
      <canvas ref={canvasRef} width={width} height={height} onMouseMove={(e)=>{
        const px = e.pageX 
        const py = e.pageY
        setOffset({ x: -px+PROJECTION_CENTER_X, y: -py+PROJECTION_CENTER_Y, z: 0.1})
      }} onClick={(e) => {
        setLooping(true)
        const x = e.pageX-PROJECTION_CENTER_X
        const y = e.pageY-PROJECTION_CENTER_Y
        createPlant(x, y, -10)
      }} />
    </div>
  );
}
