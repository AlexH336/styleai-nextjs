"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import "./sonner.module.css"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  const toastOptions = {
    unstyled: false,
    classNames: {
      toast: "group toast group-[.toaster]:bg-transparent group-[.toaster]:border-transparent group-[.toaster]:shadow-none",
      title: "group-[.toast]:text-sm group-[.toast]:font-semibold",
      description: "group-[.toast]:text-sm group-[.toast]:opacity-90",
      actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
      cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
    },
  }

  const style = {
    "--normal-bg": "transparent",
    "--normal-text": "var(--popover-foreground)",
    "--normal-border": "transparent",
    "--border-radius": "0.75rem",
  } as React.CSSProperties

  const icons = {
    success: <CircleCheckIcon className="size-4" />,
    info: <InfoIcon className="size-4" />,
    warning: <TriangleAlertIcon className="size-4" />,
    error: <OctagonXIcon className="size-4" />,
    loading: <Loader2Icon className="size-4 animate-spin" />,
  }

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group stacked-toaster"
      icons={icons}
      toastOptions={toastOptions}
      style={style}
      richColors={false}

      duration={4000}
      expand={true}
      visibleToasts={3}
      offset={24}
      {...props}
    />
  )
}

export { Toaster }
