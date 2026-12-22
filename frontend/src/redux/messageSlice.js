import { createSlice } from "@reduxjs/toolkit";

const messageSlice=createSlice({
    name:"message",
    initialState:{
        messages:[],
        artifacts:[],
        isLoading:false
        
    },
    reducers:{
       setMessages:(state,action)=>{
        state.messages=action.payload
       },
       addMessage: (state, action) => {
            state.messages.push(action.payload)
        },
       setArtifacts: (state, action) => {
            state.artifacts=action.payload
        },
        updateArtifactFile: (state, action) => {
            const { artifactIndex = 0, fileName, content } = action.payload
            const artifact = state.artifacts[artifactIndex]
            const file = artifact?.files?.find(f => f.name === fileName)
            if (file) {
                if (file.originalContent === undefined) {
                    file.originalContent = file.content
                }
                file.content = content
            }
        },
        setIsLoading:(state,action)=>{
            state.isLoading=action.payload
        }
        
    }
})

export const {setMessages,addMessage,setArtifacts,updateArtifactFile,setIsLoading}=messageSlice.actions
export default messageSlice.reducer

