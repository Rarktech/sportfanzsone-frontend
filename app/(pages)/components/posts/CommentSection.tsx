"use client";
import { useState, useEffect, useRef, useCallback, useContext } from "react";
import dynamic from "next/dynamic";
import { FC } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiMessageCircle, FiShare2, FiPlay, FiPause, FiChevronDown, FiChevronUp, FiX, FiMoreVertical, FiEdit, FiTrash2, FiFlag } from "react-icons/fi";
import UserAvatar from "@/app/components/ui/UserAvatar";
import WaveSurfer from "wavesurfer.js";
import moment from "moment";
import { UserContext } from "@/app/context/UserContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";

const CreateComment = dynamic(
  () => import("@/app/components/ui/CreateComment"),
  { ssr: false }
);
const Like = dynamic(() => import("@/app/components/ui/Like"), { ssr: false });
const Share = dynamic(() => import("@/app/components/ui/Share"), {
  ssr: false,
});
const EditComment = dynamic(() => import("@/app/components/ui/EditComment"), {
  ssr: false,
});
const DeleteComment = dynamic(
  () => import("@/app/components/ui/DeleteComment"),
  { ssr: false }
);
const ReportContentModal = dynamic(
  () => import("@/app/components/ui/ReportContentModal"),
  { ssr: false }
);

import { CommentType } from "@/types";
import { getFrontendUrl, cn } from "@/lib/utils";

interface Props {
  comment: CommentType;
  level?: number;
  postId?: string;
  highlightCommentId?: string;
}

// iOS detection utility
const isIOSDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  const userAgent = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(userAgent);
};

const Comment: FC<Props> = ({ comment, level = 0, postId, highlightCommentId }) => {
  const { user: currentUser } = useContext(UserContext);
  const [replyCount, setReplyCount] = useState<number>(
    comment?.replyCount || 0
  );
  const [likes, setLikes] = useState<number>(comment?.likes || 0);
  const [likedByUser, setLikedByUser] = useState<boolean>(
    comment?.likedByUser || false
  );
  const [shareCount, setShareCount] = useState<number>(comment?.shares || 0);
  const [commentContent, setCommentContent] = useState<string | undefined>(
    comment?.content
  );
  const [isDeleted, setIsDeleted] = useState<boolean>(
    comment?.isDeleted || false
  );
  const [updatedAt, setUpdatedAt] = useState<string | undefined>(
    comment?.updatedAt
  );
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  // Keyed by reply id so each reply's edit/delete state and content override
  // stay independent, mirroring the existing replyAudioState pattern below.
  const [replyOverrides, setReplyOverrides] = useState<
    Record<string, { content?: string; isDeleted: boolean; updatedAt?: string }>
  >({});
  const [replyDialogState, setReplyDialogState] = useState<
    Record<string, { isEditOpen: boolean; isDeleteOpen: boolean; isReportOpen: boolean }>
  >({});

  const isOwner = currentUser?.id === comment?.user?.id;
  const isAdmin = currentUser?.role === "admin";
  const isEdited =
    !isDeleted &&
    !!updatedAt &&
    moment(updatedAt).diff(moment(comment.createdAt), "seconds") > 1;

  const getReplyDialogState = (replyId: string) =>
    replyDialogState[replyId] || { isEditOpen: false, isDeleteOpen: false, isReportOpen: false };
  const setReplyDialog = (
    replyId: string,
    patch: Partial<{ isEditOpen: boolean; isDeleteOpen: boolean; isReportOpen: boolean }>
  ) =>
    setReplyDialogState((prev) => ({
      ...prev,
      [replyId]: { ...getReplyDialogState(replyId), ...patch },
    }));
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [html5AudioError, setHtml5AudioError] = useState<string | null>(null);
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [showAllReplies, setShowAllReplies] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const waveformRef = useRef<HTMLDivElement | null>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);
  const isInitializingRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const replyAudioRefs = useRef<Record<string, HTMLAudioElement | null>>({});
  
  // Reply audio state management
  const [replyAudioState, setReplyAudioState] = useState<Record<string, {
    isPlaying: boolean;
    isAudioLoading: boolean;
    audioError: string | null;
    useFallback: boolean;
    isInitialized: boolean;
  }>>({});
  const replyWaveformRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const replyWavesurferRefs = useRef<Record<string, WaveSurfer | null>>({});
  const replyInitializingRefs = useRef<Record<string, boolean>>({});

  // Facebook-style: show only 3 replies initially
  const visibleReplies = showAllReplies
    ? comment.replies || []
    : (comment.replies || []).slice(0, 3);
  const hiddenReplyCount = (comment.replies?.length || 0) - 3;

  // Deep-link support (e.g. from the admin moderation dashboard): scroll to and
  // briefly highlight a specific comment/reply when its id is passed in via
  // ?highlightComment= on the post page.
  useEffect(() => {
    if (!highlightCommentId) return;

    const isTopLevelMatch = comment.id === highlightCommentId;
    const matchingReply = (comment.replies || []).find((r) => r.id === highlightCommentId);
    if (!isTopLevelMatch && !matchingReply) return;

    if (matchingReply) {
      setShowAllReplies(true);
    }

    // Small delay lets a newly-expanded reply list render before we scroll.
    const scrollTimer = setTimeout(() => {
      document
        .getElementById(`comment-${highlightCommentId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedId(highlightCommentId);
    }, 150);

    const clearTimer = setTimeout(() => setHighlightedId(null), 4000);

    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightCommentId]);

  const initializeWaveSurfer = useCallback(
    async (retryCount = 0, maxRetries = 1) => {
      if (!comment.audioUrl || !waveformRef.current || isInitializingRef.current) return;

      isInitializingRef.current = true;
      setIsAudioLoading(true);
      setAudioError(null);

      try {
        // Custom fetch function for WaveSurfer to handle CORS and range requests
        const customFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
          const headers = new Headers(init?.headers);
          // Preserve Range header if present
          if (init?.headers) {
            const existingHeaders = init.headers;
            if (existingHeaders instanceof Headers) {
              const rangeHeader = existingHeaders.get('Range');
              if (rangeHeader) {
                headers.set('Range', rangeHeader);
              }
            } else if (Array.isArray(existingHeaders)) {
              const rangeEntry = existingHeaders.find(([key]) => key.toLowerCase() === 'range');
              if (rangeEntry) {
                headers.set('Range', rangeEntry[1]);
              }
            } else {
              const rangeValue = (existingHeaders as Record<string, string>)['Range'];
              if (rangeValue) {
                headers.set('Range', rangeValue);
              }
            }
          }
          
          const response = await fetch(input, {
            ...init,
            credentials: 'include',
            headers,
          });

          // Check for 416 Range Not Satisfiable - fallback immediately
          if (response.status === 416) {
            throw new Error('Range request not supported');
          }

          return response;
        };

        // Use MediaElement backend for better compatibility and range request support
        wavesurferRef.current = WaveSurfer.create({
          container: waveformRef.current,
          waveColor: "#aaa",
          progressColor: "#3b82f6",
          cursorColor: "#3b82f6",
          barWidth: 2,
          barGap: 1,
          height: 40,
          hideScrollbar: true,
          minPxPerSec: 20,
          backend: 'MediaElement', // Better range request support
          mediaControls: false,
          fetchParams: {
            credentials: 'include',
          },
        });

        console.log("Loading audio with WaveSurfer:", comment.audioUrl);
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/dba3a102-db87-45ce-a573-5bbb6ede2df7',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CommentSection.tsx:143',message:'WaveSurfer loading audio',data:{audioUrl:comment.audioUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
        // #endregion
        
        // Load audio with error handling
        try {
          await wavesurferRef.current.load(comment.audioUrl);
        } catch (loadError: any) {
          // Check if it's a range request error (416) or format error
          const errorMessage = loadError?.message || String(loadError);
          if (errorMessage.includes('416') || errorMessage.includes('Range') || errorMessage.includes('Format error')) {
            throw new Error('Range request or format error');
          }
          throw loadError;
        }

        wavesurferRef.current.on("ready", () => {
          setIsAudioLoading(false);
          setIsInitialized(true);
          isInitializingRef.current = false;
          console.log("WaveSurfer ready for audio:", comment.audioUrl);
        });

        wavesurferRef.current.on("error", async (error: any) => {
          setIsAudioLoading(false);
          isInitializingRef.current = false;
          
          // Check for range request or format errors - fallback immediately
          const errorMessage = error?.message || String(error);
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/dba3a102-db87-45ce-a573-5bbb6ede2df7',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CommentSection.tsx:164',message:'WaveSurfer error',data:{errorMessage,audioUrl:comment.audioUrl},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
          // #endregion
          if (errorMessage.includes('416') || errorMessage.includes('Range') || errorMessage.includes('Format error') || errorMessage.includes('MEDIA_ELEMENT_ERROR') || errorMessage.includes('Failed to fetch')) {
            // Suppress error logging for fetch/range errors since HTML5 fallback works
            setUseFallback(true);
            return;
          }
          
          // Only log non-fetch errors
          console.error(
            "WaveSurfer error:",
            error,
            "for URL:",
            comment.audioUrl
          );

          // Only retry for other errors, and only once
          if (retryCount < maxRetries) {
            console.log(
              `Retrying audio load (${retryCount + 1}/${maxRetries})...`
            );
            setTimeout(
              () => initializeWaveSurfer(retryCount + 1, maxRetries),
              1000
            );
          } else {
            setAudioError("Failed to load audio");
            setUseFallback(true);
          }
        });

        wavesurferRef.current.on("play", () => setIsPlaying(true));
        wavesurferRef.current.on("pause", () => setIsPlaying(false));
        wavesurferRef.current.on("finish", () => setIsPlaying(false));
      } catch (error: unknown) {
        isInitializingRef.current = false;
        setIsAudioLoading(false);
        
        // Check for range request errors or fetch errors - fallback immediately
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (errorMessage.includes('416') || errorMessage.includes('Range') || errorMessage.includes('Format error') || errorMessage.includes('Failed to fetch')) {
          // Suppress error logging for fetch/range errors since HTML5 fallback works
          setUseFallback(true);
          return;
        }
        
        // Only log non-fetch errors
        console.error(
          "WaveSurfer initialization error:",
          errorMessage,
          "for URL:",
          comment.audioUrl
        );

        // Only retry once for other errors
        if (retryCount < maxRetries) {
          console.log(
            `Retrying audio load (${retryCount + 1}/${maxRetries})...`
          );
          setTimeout(
            () => initializeWaveSurfer(retryCount + 1, maxRetries),
            1000
          );
        } else {
          setAudioError(
            error instanceof Error
              ? error.message
              : "Failed to initialize audio player"
          );
          setUseFallback(true);
        }
      }
    },
    [comment.audioUrl]
  );

  // Force fallback for iOS devices on mount
  useEffect(() => {
    if (isIOSDevice() && comment.audioUrl) {
      setUseFallback(true);
      setHtml5AudioError(null);
    }
  }, [comment.audioUrl]);

  // Handle HTML5 audio errors (iOS only)
  const handleAudioError = useCallback((e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    if (!isIOSDevice()) return; // Only handle errors on iOS
    
    const audioElement = e.currentTarget;
    const error = audioElement.error;
    let errorMessage = 'Failed to load audio';
    
    if (error) {
      switch (error.code) {
        case MediaError.MEDIA_ERR_ABORTED:
          errorMessage = 'Audio loading aborted';
          break;
        case MediaError.MEDIA_ERR_NETWORK:
          errorMessage = 'Network error loading audio';
          break;
        case MediaError.MEDIA_ERR_DECODE:
          errorMessage = 'Audio decode error';
          break;
        case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
          errorMessage = 'Audio format not supported';
          break;
        default:
          errorMessage = `Audio error (code: ${error.code})`;
      }
    }
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/dba3a102-db87-45ce-a573-5bbb6ede2df7',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'CommentSection.tsx:253',message:'HTML5 audio error',data:{errorCode:error?.code,errorMessage,audioSrc:audioElement.src},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    
    console.error('Audio element error (iOS):', errorMessage, error, comment.audioUrl);
    setHtml5AudioError(errorMessage);
  }, [comment.audioUrl]);

  const handleAudioLoadStart = useCallback(() => {
    if (isIOSDevice()) {
      setHtml5AudioError(null);
    }
  }, []);

  const handleAudioCanPlay = useCallback(() => {
    if (isIOSDevice()) {
      setHtml5AudioError(null);
    }
  }, []);

  const handleAudioLoadedMetadata = useCallback((e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    const audioElement = e.currentTarget;
    const duration = audioElement.duration;
    if (duration && duration > 0 && !isNaN(duration) && isFinite(duration)) {
      setAudioDuration(duration);
      console.log(`✅ Audio duration loaded: ${duration.toFixed(2)}s`);
    } else {
      console.warn(`⚠️ Invalid duration loaded: ${duration}`);
      setPlaybackError('Duration metadata not available');
    }
  }, []);

  const handleAudioTimeUpdate = useCallback((e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    const audioElement = e.currentTarget;
    setCurrentTime(audioElement.currentTime);
    
    // Detect if playback has stopped prematurely (stuck at same time)
    if (audioElement.paused === false && audioElement.ended === false) {
      const progress = audioElement.currentTime / audioElement.duration;
      // If we're not near the end but playback seems stuck, log warning
      if (progress < 0.9 && audioElement.readyState < 3) {
        console.warn(`⚠️ Playback may be stuck at ${audioElement.currentTime.toFixed(2)}s`);
      }
    }
  }, []);

  const handleAudioEnded = useCallback((e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
    const audioElement = e.currentTarget;
    console.log(`✅ Audio playback completed: ${audioElement.duration.toFixed(2)}s`);
    setCurrentTime(0);
    setPlaybackError(null);
  }, []);

  // Set webkit-playsinline attribute for iOS compatibility
  useEffect(() => {
    if (audioRef.current && isIOSDevice()) {
      audioRef.current.setAttribute('webkit-playsinline', 'true');
    }
  }, [useFallback, comment.audioUrl]);

  // Initialize reply audio state with fallback for iOS
  useEffect(() => {
    if (isIOSDevice() && comment.replies) {
      const iosReplyState: Record<string, {
        isPlaying: boolean;
        isAudioLoading: boolean;
        audioError: string | null;
        useFallback: boolean;
        isInitialized: boolean;
        html5AudioError: string | null;
      }> = {};
      
      comment.replies.forEach((reply) => {
        if (reply.audioUrl) {
          iosReplyState[reply.id] = {
            isPlaying: false,
            isAudioLoading: false,
            audioError: null,
            useFallback: true,
            isInitialized: false,
            html5AudioError: null,
          };
        }
      });
      
      if (Object.keys(iosReplyState).length > 0) {
        setReplyAudioState(iosReplyState);
      }
    }
  }, [comment.replies]);

  // Handle reply audio errors (iOS only)
  const handleReplyAudioError = useCallback((replyId: string, audioUrl: string) => {
    return (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
      if (!isIOSDevice()) return; // Only handle errors on iOS
      
      const audioElement = e.currentTarget;
      const error = audioElement.error;
      let errorMessage = 'Failed to load audio';
      
      if (error) {
        switch (error.code) {
          case MediaError.MEDIA_ERR_ABORTED:
            errorMessage = 'Audio loading aborted';
            break;
          case MediaError.MEDIA_ERR_NETWORK:
            errorMessage = 'Network error loading audio';
            break;
          case MediaError.MEDIA_ERR_DECODE:
            errorMessage = 'Audio decode error';
            break;
          case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMessage = 'Audio format not supported';
            break;
          default:
            errorMessage = `Audio error (code: ${error.code})`;
        }
      }
      
      console.error('Reply audio element error (iOS):', errorMessage, error, audioUrl);
      setReplyAudioState(prev => ({
        ...prev,
        [replyId]: { ...prev[replyId], html5AudioError: errorMessage }
      }));
    };
  }, []);

  const handleReplyAudioLoadStart = useCallback((replyId: string) => {
    return () => {
      if (isIOSDevice()) {
        setReplyAudioState(prev => ({
          ...prev,
          [replyId]: { ...prev[replyId], html5AudioError: null }
        }));
      }
    };
  }, []);

  const handleReplyAudioCanPlay = useCallback((replyId: string) => {
    return () => {
      if (isIOSDevice()) {
        setReplyAudioState(prev => ({
          ...prev,
          [replyId]: { ...prev[replyId], html5AudioError: null }
        }));
      }
    };
  }, []);

  // Set webkit-playsinline attribute for reply audio elements on iOS
  useEffect(() => {
    if (isIOSDevice() && comment.replies) {
      comment.replies.forEach((reply) => {
        if (reply.audioUrl && replyAudioRefs.current[reply.id]) {
          replyAudioRefs.current[reply.id]?.setAttribute('webkit-playsinline', 'true');
        }
      });
    }
  }, [comment.replies, replyAudioState]);

  // Cleanup on unmount
  useEffect(() => {
      return () => {
        if (wavesurferRef.current) {
          wavesurferRef.current.destroy();
          wavesurferRef.current = null;
        isInitializingRef.current = false;
        }
      };
  }, []);

  // Lazy loading: Initialize WaveSurfer only when user clicks play
  const handlePlayPause = useCallback(() => {
    // If not initialized and not loading, initialize first
    if (!isInitialized && !isAudioLoading && !isInitializingRef.current && comment.audioUrl && waveformRef.current) {
      initializeWaveSurfer();
      return;
    }

    // If already initialized, play/pause
    if (wavesurferRef.current && !isAudioLoading && !audioError && isInitialized) {
      wavesurferRef.current.playPause();
    }
  }, [isAudioLoading, audioError, isInitialized, comment.audioUrl, initializeWaveSurfer]);

  // Initialize WaveSurfer for reply audio
  const initializeReplyWaveSurfer = useCallback(
    async (replyId: string, audioUrl: string, retryCount = 0, maxRetries = 1) => {
      if (!audioUrl || !replyWaveformRefs.current[replyId] || replyInitializingRefs.current[replyId]) return;

      replyInitializingRefs.current[replyId] = true;
      setReplyAudioState(prev => ({
        ...prev,
        [replyId]: { ...prev[replyId], isAudioLoading: true, audioError: null }
      }));

      try {
        const customFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
          const headers = new Headers(init?.headers);
          if (init?.headers) {
            const existingHeaders = init.headers;
            if (existingHeaders instanceof Headers) {
              const rangeHeader = existingHeaders.get('Range');
              if (rangeHeader) headers.set('Range', rangeHeader);
            } else if (Array.isArray(existingHeaders)) {
              const rangeEntry = existingHeaders.find(([key]) => key.toLowerCase() === 'range');
              if (rangeEntry) headers.set('Range', rangeEntry[1]);
            } else {
              const rangeValue = (existingHeaders as Record<string, string>)['Range'];
              if (rangeValue) headers.set('Range', rangeValue);
            }
          }
          
          const response = await fetch(input, {
            ...init,
            credentials: 'include',
            headers,
          });

          if (response.status === 416) {
            throw new Error('Range request not supported');
          }

          return response;
        };

        replyWavesurferRefs.current[replyId] = WaveSurfer.create({
          container: replyWaveformRefs.current[replyId]!,
          waveColor: "#aaa",
          progressColor: "#3b82f6",
          cursorColor: "#3b82f6",
          barWidth: 2,
          barGap: 1,
          height: 40,
          hideScrollbar: true,
          minPxPerSec: 20,
          backend: 'MediaElement',
          mediaControls: false,
          fetchParams: {
            credentials: 'include',
          },
        });

        try {
          await replyWavesurferRefs.current[replyId]!.load(audioUrl);
        } catch (loadError: any) {
          const errorMessage = loadError?.message || String(loadError);
          if (errorMessage.includes('416') || errorMessage.includes('Range') || errorMessage.includes('Format error')) {
            throw new Error('Range request or format error');
          }
          throw loadError;
        }

        replyWavesurferRefs.current[replyId]!.on("ready", () => {
          setReplyAudioState(prev => ({
            ...prev,
            [replyId]: { ...prev[replyId], isAudioLoading: false, isInitialized: true }
          }));
          replyInitializingRefs.current[replyId] = false;
        });

        replyWavesurferRefs.current[replyId]!.on("error", async (error: any) => {
          replyInitializingRefs.current[replyId] = false;
          const errorMessage = error?.message || String(error);
          if (errorMessage.includes('416') || errorMessage.includes('Range') || errorMessage.includes('Format error') || errorMessage.includes('MEDIA_ELEMENT_ERROR') || errorMessage.includes('Failed to fetch')) {
            setReplyAudioState(prev => ({
              ...prev,
              [replyId]: { ...prev[replyId], isAudioLoading: false, useFallback: true }
            }));
            return;
          }
          
          if (retryCount < maxRetries) {
            setTimeout(() => initializeReplyWaveSurfer(replyId, audioUrl, retryCount + 1, maxRetries), 1000);
          } else {
            setReplyAudioState(prev => ({
              ...prev,
              [replyId]: { ...prev[replyId], isAudioLoading: false, audioError: "Failed to load audio", useFallback: true }
            }));
          }
        });

        replyWavesurferRefs.current[replyId]!.on("play", () => {
          setReplyAudioState(prev => ({
            ...prev,
            [replyId]: { ...prev[replyId], isPlaying: true }
          }));
        });
        replyWavesurferRefs.current[replyId]!.on("pause", () => {
          setReplyAudioState(prev => ({
            ...prev,
            [replyId]: { ...prev[replyId], isPlaying: false }
          }));
        });
        replyWavesurferRefs.current[replyId]!.on("finish", () => {
          setReplyAudioState(prev => ({
            ...prev,
            [replyId]: { ...prev[replyId], isPlaying: false }
          }));
        });
      } catch (error: unknown) {
        replyInitializingRefs.current[replyId] = false;
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (errorMessage.includes('416') || errorMessage.includes('Range') || errorMessage.includes('Format error') || errorMessage.includes('Failed to fetch')) {
          setReplyAudioState(prev => ({
            ...prev,
            [replyId]: { ...prev[replyId], isAudioLoading: false, useFallback: true }
          }));
          return;
        }
        
        if (retryCount < maxRetries) {
          setTimeout(() => initializeReplyWaveSurfer(replyId, audioUrl, retryCount + 1, maxRetries), 1000);
        } else {
          setReplyAudioState(prev => ({
            ...prev,
            [replyId]: { ...prev[replyId], isAudioLoading: false, audioError: errorMessage, useFallback: true }
          }));
        }
      }
    },
    []
  );

  // Handle reply audio play/pause
  const handleReplyPlayPause = useCallback((replyId: string, audioUrl: string) => {
    const state = replyAudioState[replyId] || { isInitialized: false, isAudioLoading: false, audioError: null };
    
    if (!state.isInitialized && !state.isAudioLoading && !replyInitializingRefs.current[replyId] && audioUrl && replyWaveformRefs.current[replyId]) {
      initializeReplyWaveSurfer(replyId, audioUrl);
      return;
    }

    if (replyWavesurferRefs.current[replyId] && !state.isAudioLoading && !state.audioError && state.isInitialized) {
      replyWavesurferRefs.current[replyId]!.playPause();
    }
  }, [replyAudioState, initializeReplyWaveSurfer]);

  // Cleanup reply audio on unmount
  useEffect(() => {
    return () => {
      Object.values(replyWavesurferRefs.current).forEach(wavesurfer => {
        if (wavesurfer) {
          wavesurfer.destroy();
        }
      });
    };
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      {/* Parent Comment */}
      <div
        id={`comment-${comment.id}`}
        className={cn(
          "flex items-start gap-3 p-3 rounded-lg transition-colors",
          highlightedId === comment.id
            ? "bg-yellow-100 ring-2 ring-yellow-400"
            : "hover:bg-gray-50"
        )}
      >
          <UserAvatar
            user={comment.user}
            size="md"
          className="size-8 flex-shrink-0"
          />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Link
              href={`/account/@${comment.user.username}`}
              className="font-semibold text-sm text-gray-900 hover:underline"
            >
              @{comment.user.username}
            </Link>
            <span className="text-gray-500 text-xs">
              {moment(comment.createdAt).fromNow()}
                </span>
            {isEdited && (
              <span className="text-gray-400 text-xs">(edited)</span>
            )}
            {!isDeleted && currentUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="ml-auto p-1 hover:bg-gray-100 rounded-full transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <FiMoreVertical className="h-4 w-4 text-gray-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  onClick={(e) => e.stopPropagation()}
                >
                  {isOwner && (
                    <DropdownMenuItem
                      className="flex items-center gap-2 cursor-pointer"
                      onSelect={(e) => {
                        e.preventDefault();
                        setIsEditOpen(true);
                      }}
                    >
                      <FiEdit className="h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                  )}
                  {(isOwner || isAdmin) && (
                    <DropdownMenuItem
                      variant="destructive"
                      className="flex items-center gap-2 cursor-pointer"
                      onSelect={(e) => {
                        e.preventDefault();
                        setIsDeleteOpen(true);
                      }}
                    >
                      <FiTrash2 className="h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  )}
                  {!isOwner && (
                    <DropdownMenuItem
                      className="flex items-center gap-2 cursor-pointer"
                      onSelect={(e) => {
                        e.preventDefault();
                        setIsReportOpen(true);
                      }}
                    >
                      <FiFlag className="h-4 w-4" />
                      Report
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {isDeleted ? (
            <p className="text-gray-400 text-sm italic mb-2">[deleted]</p>
          ) : (
            commentContent && (
              <p className="text-gray-800 text-sm mb-2 break-words">
                {commentContent}
              </p>
            )
          )}

          {!isDeleted && comment.imageUrl && (
            <div className="mb-2">
              <Image
                src={comment.imageUrl}
                alt="Comment image"
                className="max-h-40 rounded object-cover cursor-pointer hover:opacity-90 transition-opacity"
                width={400}
                height={200}
                onClick={() => setSelectedImage(comment.imageUrl || null)}
                onError={(e) =>
                  console.error(`Failed to load image: ${comment.imageUrl}`, e)
                }
              />
            </div>
          )}

          {!isDeleted && comment.audioUrl && (
            <div className="flex items-center gap-2 mb-2">
              {useFallback ? (
                <>
                  <audio
                    ref={audioRef}
                    controls
                    src={comment.audioUrl}
                    className="w-full max-w-[80%]"
                    preload="metadata"
                    playsInline
                    crossOrigin="anonymous"
                    onError={handleAudioError}
                    onLoadStart={handleAudioLoadStart}
                    onCanPlay={handleAudioCanPlay}
                    onLoadedMetadata={handleAudioLoadedMetadata}
                    onTimeUpdate={handleAudioTimeUpdate}
                    onEnded={handleAudioEnded}
                  >
                    Your browser does not support the audio element.
                  </audio>
                  {isIOSDevice() && html5AudioError && (
                    <p className="text-red-500 text-xs mt-1">{html5AudioError}</p>
                  )}
                  {audioDuration && (
                    <span className="text-xs text-gray-500 ml-2">
                      {Math.floor(audioDuration / 60)}:{(Math.floor(audioDuration % 60)).toString().padStart(2, '0')}
                    </span>
                  )}
                  {playbackError && (
                    <p className="text-orange-500 text-xs mt-1">{playbackError}</p>
                  )}
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handlePlayPause}
                    disabled={isAudioLoading && !isInitialized}
                    className={`p-2 bg-gray-200 size-8 text-gray-700 rounded-full hover:bg-gray-300 transition-opacity ${
                      (isAudioLoading && !isInitialized) || audioError
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    {isAudioLoading && !isInitialized ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                    ) : isPlaying ? (
                      <FiPause />
                    ) : (
                      <FiPlay />
                    )}
                  </button>
                  <div
                    ref={waveformRef}
                    className="w-full max-w-[80%] h-8 bg-gray-100 rounded"
                    style={{ minHeight: "32px", minWidth: "100px" }}
                  ></div>
                </>
              )}
              {isAudioLoading && !isInitialized && (
                <p className="text-gray-500 text-xs">Loading audio...</p>
              )}
              {audioError && !useFallback && (
                <p className="text-red-500 text-xs">Error loading audio</p>
              )}
            </div>
          )}
          
          {!isDeleted && (
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <Like
                commentId={comment.id}
                initialLiked={comment.likedByUser}
                initialLikeCount={comment.likes}
                onSuccess={(liked, likeCount) => {
                  setLikedByUser(liked);
                  setLikes(likeCount);
                }}
              />
              <CreateComment
                replyTo={comment.user}
                replyToContent={commentContent || ""}
                parentCommentId={comment.id}
                rootCommentId={comment.id}
                onSuccess={() => setReplyCount((prev) => prev + 1)}
              >
                <span className="hover:text-gray-700 cursor-pointer">Reply</span>
              </CreateComment>
              <Share
                commentId={comment.id}
                postId={postId}
                initialShareCount={comment.shares}
                shareUrl={postId ? `${getFrontendUrl()}/post/${postId}` : undefined}
                onSuccess={() => setShareCount((prev) => prev + 1)}
              >
                <span className="hover:text-gray-700 cursor-pointer">Share</span>
              </Share>
            </div>
          )}

          {isOwner && (
            <EditComment
              open={isEditOpen}
              onOpenChange={setIsEditOpen}
              commentId={comment.id}
              initialContent={commentContent || ""}
              onSuccess={(newContent, newUpdatedAt) => {
                setCommentContent(newContent);
                setUpdatedAt(newUpdatedAt);
              }}
            />
          )}
          {(isOwner || isAdmin) && (
            <DeleteComment
              open={isDeleteOpen}
              onOpenChange={setIsDeleteOpen}
              commentId={comment.id}
              onSuccess={() => setIsDeleted(true)}
            />
          )}
          {!isOwner && (
            <ReportContentModal
              open={isReportOpen}
              onOpenChange={setIsReportOpen}
              targetType="comment"
              targetId={comment.id}
            />
          )}
        </div>
      </div>

      {/* Replies Section */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="ml-11 mt-2">
          {/* Show replies */}
          {visibleReplies.map((reply) => {
            const replyOverride = replyOverrides[reply.id];
            const replyContent = replyOverride?.content ?? reply.content;
            const replyIsDeleted = replyOverride?.isDeleted ?? reply.isDeleted ?? false;
            const replyUpdatedAt = replyOverride?.updatedAt ?? reply.updatedAt;
            const replyIsOwner = currentUser?.id === reply.user?.id;
            const replyIsEdited =
              !replyIsDeleted &&
              !!replyUpdatedAt &&
              moment(replyUpdatedAt).diff(moment(reply.createdAt), "seconds") > 1;
            const replyDialog = getReplyDialogState(reply.id);

            return (
            <div
              key={reply.id}
              id={`comment-${reply.id}`}
              className={cn(
                "flex items-start gap-3 p-2 rounded-lg transition-colors",
                highlightedId === reply.id
                  ? "bg-yellow-100 ring-2 ring-yellow-400"
                  : "hover:bg-gray-50"
              )}
            >
              <UserAvatar
                user={reply.user}
                size="sm"
                className="size-6 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Link
                    href={`/account/@${reply.user.username}`}
                    className="font-semibold text-xs text-gray-900 hover:underline"
                  >
                    @{reply.user.username}
                  </Link>
                  {reply.replyTo && (
                    <span className="text-gray-500 text-xs">
                      replied to <span className="font-medium">@{reply.replyTo.username}</span>
                    </span>
                  )}
                  <span className="text-gray-500 text-xs">
                    {moment(reply.createdAt).fromNow()}
                  </span>
                  {replyIsEdited && (
                    <span className="text-gray-400 text-xs">(edited)</span>
                  )}
                  {!replyIsDeleted && currentUser && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className="ml-auto p-1 hover:bg-gray-100 rounded-full transition-colors"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FiMoreVertical className="h-3.5 w-3.5 text-gray-500" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {replyIsOwner && (
                          <DropdownMenuItem
                            className="flex items-center gap-2 cursor-pointer"
                            onSelect={(e) => {
                              e.preventDefault();
                              setReplyDialog(reply.id, { isEditOpen: true });
                            }}
                          >
                            <FiEdit className="h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                        )}
                        {(replyIsOwner || isAdmin) && (
                          <DropdownMenuItem
                            variant="destructive"
                            className="flex items-center gap-2 cursor-pointer"
                            onSelect={(e) => {
                              e.preventDefault();
                              setReplyDialog(reply.id, { isDeleteOpen: true });
                            }}
                          >
                            <FiTrash2 className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        )}
                        {!replyIsOwner && (
                          <DropdownMenuItem
                            className="flex items-center gap-2 cursor-pointer"
                            onSelect={(e) => {
                              e.preventDefault();
                              setReplyDialog(reply.id, { isReportOpen: true });
                            }}
                          >
                            <FiFlag className="h-4 w-4" />
                            Report
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                {replyIsDeleted ? (
                  <p className="text-gray-400 text-xs italic mb-1">[deleted]</p>
                ) : (
                  replyContent && (
                    <p className="text-gray-800 text-xs mb-1 break-words">
                      {reply.replyTo && (
                        <span className="text-blue-600 font-medium">@{reply.replyTo.username} </span>
                      )}
                      {replyContent}
                    </p>
                  )
                )}

                {!replyIsDeleted && reply.imageUrl && (
                  <div className="mb-1">
                    <Image
                      src={reply.imageUrl}
                      alt="Reply image"
                      className="max-h-32 rounded object-cover cursor-pointer hover:opacity-90 transition-opacity"
                      width={300}
                      height={150}
                      onClick={() => setSelectedImage(reply.imageUrl || null)}
                    />
                  </div>
                )}

                {!replyIsDeleted && reply.audioUrl && (() => {
                  const existingState = replyAudioState[reply.id] as {
                    isPlaying: boolean;
                    isAudioLoading: boolean;
                    audioError: string | null;
                    useFallback: boolean;
                    isInitialized: boolean;
                    html5AudioError?: string | null;
                  } | undefined;
                  const replyState: {
                    isPlaying: boolean;
                    isAudioLoading: boolean;
                    audioError: string | null;
                    useFallback: boolean;
                    isInitialized: boolean;
                    html5AudioError: string | null;
                  } = existingState ? {
                    ...existingState,
                    html5AudioError: existingState.html5AudioError ?? null,
                  } : {
                    isPlaying: false,
                    isAudioLoading: false,
                    audioError: null,
                    useFallback: false,
                    isInitialized: false,
                    html5AudioError: null,
                  };
                  
                  return (
                    <div className="flex items-center gap-2 mb-1">
                      {replyState.useFallback ? (
                        <>
                          <audio
                            ref={(el) => {
                              if (el) replyAudioRefs.current[reply.id] = el;
                            }}
                            controls
                            src={reply.audioUrl}
                            className="w-full max-w-[80%]"
                            preload="metadata"
                            playsInline
                            crossOrigin="anonymous"
                            onError={handleReplyAudioError(reply.id, reply.audioUrl!)}
                            onLoadStart={handleReplyAudioLoadStart(reply.id)}
                            onCanPlay={handleReplyAudioCanPlay(reply.id)}
                          >
                            Your browser does not support the audio element.
                          </audio>
                          {isIOSDevice() && replyState.html5AudioError && (
                            <p className="text-red-500 text-xs mt-1">{replyState.html5AudioError}</p>
                          )}
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleReplyPlayPause(reply.id, reply.audioUrl!)}
                            disabled={replyState.isAudioLoading && !replyState.isInitialized}
                            className={`p-1.5 bg-gray-200 size-7 text-gray-700 rounded-full hover:bg-gray-300 transition-opacity ${
                              (replyState.isAudioLoading && !replyState.isInitialized) || replyState.audioError
                                ? "opacity-50 cursor-not-allowed"
                                : "cursor-pointer"
                            }`}
                          >
                            {replyState.isAudioLoading && !replyState.isInitialized ? (
                              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-600"></div>
                            ) : replyState.isPlaying ? (
                              <FiPause className="w-3 h-3" />
                            ) : (
                              <FiPlay className="w-3 h-3" />
                            )}
                          </button>
                          <div
                            ref={(el) => {
                              if (el) replyWaveformRefs.current[reply.id] = el;
                            }}
                            className="w-full max-w-[80%] h-7 bg-gray-100 rounded"
                            style={{ minHeight: "28px", minWidth: "100px" }}
                          ></div>
                        </>
                      )}
                      {replyState.isAudioLoading && !replyState.isInitialized && (
                        <p className="text-gray-500 text-xs">Loading audio...</p>
                      )}
                      {replyState.audioError && !replyState.useFallback && (
                        <p className="text-red-500 text-xs">Error loading audio</p>
                      )}
                    </div>
                  );
                })()}
                
                {!replyIsDeleted && (
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <Like
                      commentId={reply.id}
                      initialLiked={reply.likedByUser}
                      initialLikeCount={reply.likes}
                      onSuccess={() => {}}
                    />
                    <CreateComment
                      replyTo={reply.user}
                      replyToContent={replyContent || ""}
                      parentCommentId={reply.id}
                      rootCommentId={comment.id}
                      onSuccess={() => setReplyCount((prev) => prev + 1)}
                    >
                      <span className="hover:text-gray-700 cursor-pointer">Reply</span>
                    </CreateComment>
                  </div>
                )}

                {replyIsOwner && (
                  <EditComment
                    open={replyDialog.isEditOpen}
                    onOpenChange={(open) =>
                      setReplyDialog(reply.id, { isEditOpen: open })
                    }
                    commentId={reply.id}
                    initialContent={replyContent || ""}
                    onSuccess={(newContent, newUpdatedAt) =>
                      setReplyOverrides((prev) => ({
                        ...prev,
                        [reply.id]: {
                          ...prev[reply.id],
                          content: newContent,
                          isDeleted: false,
                          updatedAt: newUpdatedAt,
                        },
                      }))
                    }
                  />
                )}
                {(replyIsOwner || isAdmin) && (
                  <DeleteComment
                    open={replyDialog.isDeleteOpen}
                    onOpenChange={(open) =>
                      setReplyDialog(reply.id, { isDeleteOpen: open })
                    }
                    commentId={reply.id}
                    onSuccess={() =>
                      setReplyOverrides((prev) => ({
                        ...prev,
                        [reply.id]: { ...prev[reply.id], isDeleted: true },
                      }))
                    }
                  />
                )}
                {!replyIsOwner && (
                  <ReportContentModal
                    open={replyDialog.isReportOpen}
                    onOpenChange={(open) =>
                      setReplyDialog(reply.id, { isReportOpen: open })
                    }
                    targetType="comment"
                    targetId={reply.id}
                  />
                )}
              </div>
            </div>
            );
          })}
          
          {/* View more replies button */}
          {hiddenReplyCount > 0 && (
            <button
              onClick={() => setShowAllReplies(!showAllReplies)}
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium mt-1 ml-9"
            >
              {showAllReplies ? (
                <>
                  <FiChevronUp className="size-3" />
                  Hide {hiddenReplyCount} replies
                </>
              ) : (
                <>
                  <FiChevronDown className="size-3" />
                  View {hiddenReplyCount} more replies
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Image Viewer Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-[90vw] max-h-[90vh] p-4">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 z-10 bg-black bg-opacity-50 rounded-full p-2"
            >
              <FiX className="h-6 w-6" />
            </button>
            <img 
              src={selectedImage} 
              alt="Full size" 
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Comment;
