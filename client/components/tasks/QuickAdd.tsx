"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Priority } from "@/types";

interface QuickAddProps {
  onAdd: (title: string, priority: Priority, dueDate: string | null) => void;
}

export default function QuickAdd({onAdd}: QuickAddProps){
    const [isOpen, setIsOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [priority, setPriority] = useState<Priority>(4);
    const [date, setDate] = useState("");

    function reset(){
        setIsOpen(false)
        setTitle('')
        setPriority(4)
        setDate('')
    }

    function handleSubmit(e: React.FormEvent){
        e.preventDefault()
        
    }
}