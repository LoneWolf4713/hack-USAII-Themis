// frontend/src/hooks/useComplaint.js
// Single source of truth for all complaint state
// Manages: phase, messages, facts, documents, loading

import { useState, useCallback } from 'react'
import { sendChat, generateComplaint } from '../api.js'

// Initial state shape — exported so components can reference it
export const INITIAL_STATE = {
  phase: 'INTAKE',
  messages: [],
  authorityId: null,
  country: null,
  domain: null,
  collectedFacts: {},
  authority: null,      // authority details for confirm card
  documents: null,      // { portalDocument, emailDocument, authorityName, portalUrl }
  rightsBriefing: null,
  isLoading: false,
  error: null
}

export function useComplaint() {
  const [complaint, setComplaint] = useState(INITIAL_STATE)

  // Helper to add a message to the messages array
  const addMessage = useCallback((role, content) => {
    setComplaint(prev => ({
      ...prev,
      messages: [...prev.messages, { role, content }]
    }))
  }, [])

  /**
   * Send a user message and handle the response
   * Used during INTAKE and COLLECT phases
   */
  const sendMessage = useCallback(async (userText) => {
    if (!userText.trim()) return
    if (complaint.isLoading) return

    // Optimistically add user message to chat
    const updatedMessages = [
      ...complaint.messages,
      { role: 'user', content: userText }
    ]

    setComplaint(prev => ({
      ...prev,
      messages: updatedMessages,
      isLoading: true,
      error: null
    }))

    try {
      const result = await sendChat({
        messages: updatedMessages,
        state: complaint.phase,
        authorityId: complaint.authorityId,
        collectedFacts: complaint.collectedFacts,
        country: complaint.country,
        domain: complaint.domain
      })

      // Guard empty responses
      const finalReply = (result.reply === '__EMPTY_RESPONSE__' || !result.reply || result.reply.trim() === '')
        ? "I'm still thinking — could you say that again?"
        : result.reply

      // Add assistant reply to messages
      const messagesWithReply = [
        ...updatedMessages,
        { role: 'assistant', content: finalReply }
      ]

      setComplaint(prev => ({
        ...prev,
        messages: messagesWithReply,
        phase: result.state,
        authorityId: result.authorityId,
        country: result.country,
        domain: result.domain,
        collectedFacts: result.collectedFacts,
        authority: result.authority || prev.authority,
        isLoading: false,
        error: null
      }))

    } catch (err) {
      // Add error as system message so user can see it in chat
      const messagesWithError = [
        ...updatedMessages,
        {
          role: 'system-error',
          content: 'Something went wrong. Please try again.'
        }
      ]
      setComplaint(prev => ({
        ...prev,
        messages: messagesWithError,
        isLoading: false,
        error: err.message
      }))
    }
  }, [complaint])

  /**
   * User confirmed the authority on the confirm card
   * Transitions CONFIRM → COLLECT
   */
  const confirmAuthority = useCallback(async () => {
    if (complaint.isLoading) return

    setComplaint(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      const confirmMessage = { role: 'user', content: 'Yes, that is correct.' }
      const updatedMessages = [...complaint.messages, confirmMessage]

      const result = await sendChat({
        messages: updatedMessages,
        state: 'CONFIRM',
        authorityId: complaint.authorityId,
        collectedFacts: complaint.collectedFacts,
        country: complaint.country,
        domain: complaint.domain
      })

      const messagesWithReply = [
        ...updatedMessages,
        { role: 'assistant', content: result.reply }
      ]

      setComplaint(prev => ({
        ...prev,
        messages: messagesWithReply,
        phase: result.state,
        collectedFacts: result.collectedFacts,
        isLoading: false,
        error: null
      }))

    } catch (err) {
      setComplaint(prev => ({
        ...prev,
        isLoading: false,
        error: err.message
      }))
    }
  }, [complaint])

  /**
   * User rejected the authority — go back to INTAKE
   */
  const rejectAuthority = useCallback(() => {
    setComplaint(prev => ({
      ...prev,
      phase: 'INTAKE',
      authorityId: null,
      country: null,
      domain: null,
      authority: null,
      collectedFacts: {},
      messages: [
        ...prev.messages,
        {
          role: 'assistant',
          content: "I apologize for the confusion. Could you tell me more about your situation? Are you in India or the US, and is this about an online purchase or a flight?"
        }
      ]
    }))
  }, [])

  /**
   * User confirmed collected facts on review card
   * Triggers document generation
   */
  const confirmFacts = useCallback(async () => {
    if (complaint.isLoading) return

    setComplaint(prev => ({
      ...prev,
      phase: 'GENERATING',
      isLoading: true,
      error: null
    }))

    try {
      const result = await generateComplaint({
        authorityId: complaint.authorityId,
        collectedFacts: complaint.collectedFacts,
        country: complaint.country,
        domain: complaint.domain
      })

      setComplaint(prev => ({
        ...prev,
        phase: 'RIGHTS',
        documents: result,
        rightsBriefing: result.rightsBriefing ?? null,
        isLoading: false,
        error: null
      }))

    } catch (err) {
      setComplaint(prev => ({
        ...prev,
        phase: 'REVIEW',
        isLoading: false,
        error: 'Document generation failed. Please try again.'
      }))
    }
  }, [complaint])

  /**
   * Transition from RIGHTS to GENERATE phase (documents view)
   */
  const proceedToDocuments = useCallback(() => {
    setComplaint(prev => ({ ...prev, phase: 'GENERATE' }))
  }, [])

  /**
   * Reset everything back to initial state
   */
  const reset = useCallback(() => {
    setComplaint(INITIAL_STATE)
  }, [])

  return {
    complaint,
    sendMessage,
    confirmAuthority,
    rejectAuthority,
    confirmFacts,
    proceedToDocuments,
    reset
  }
}

export default useComplaint;
