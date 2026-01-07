"use client";
import { useCallback, useEffect, useRef, useState } from "react";
type Point2D = { x: number; y: number; }
type PlantType = (Point2D & { segments: Point2D[] })
export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const plants = useRef<PlantType[]>([])
  const createPlant = useCallback((x: number, y: number) => {
    plants.current.push({
      x,
      y,
      segments: [{
        x,
        y: y - 10,
      }]
    })
  }, [])
  const update = (canvas: HTMLCanvasElement) => {
    return {
      plants: plants.current.map(({ x, y, segments }) => {
        const lastSegment = segments.at(-1)
        let xs = x
        let ys = y
        if (lastSegment) {
          const { x: tx, y: ty } = lastSegment;
          xs = tx
          ys = ty
        }
        return {
          x,
          y,
          segments: [
            ...segments,
            {
              x: xs + (Math.random() - 0.5) * 3, y: ys - 3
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
  const drawPlants = (ctx: CanvasRenderingContext2D, plants: PlantType[]) => {
    ctx.beginPath()
    ctx.strokeStyle = 'green'
    ctx.lineWidth = 3
    plants.forEach(({ x, y, segments }) => {
      ctx.moveTo(x, y)
      segments.forEach(({ x: segmentX, y: segmentY }) => {
        ctx.lineTo(segmentX, segmentY)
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
      <canvas ref={canvasRef} width={1080} height={900} onClick={(e) => {
        setLooping(true)
        const x = e.pageX
        const y = e.pageY
        createPlant(x, y)
      }} />
    </div>
  );
}
