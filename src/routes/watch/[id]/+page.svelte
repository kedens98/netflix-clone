<script lang="ts">
	import { goto } from '$app/navigation';
	import type { Title, Episode } from '$lib/types';
	import VideoPlayerControls from '$lib/components/VideoPlayerControls.svelte';
	import SeekBar from '$lib/components/SeekBar.svelte';
	import SkipIntroButton from '$lib/components/SkipIntroButton.svelte';
	import NextEpisodeCountdown from '$lib/components/NextEpisodeCountdown.svelte';

	let { data } = $props<{
		data: {
			title: Title | null;
			progressPercent: number;
			currentEpisode: Episode | null;
			nextEpisode: { episode: Episode; seasonNumber: number } | null;
			currentSeason: { id: string; season_number: number; name: string } | null;
			totalEpisodes: number;
		};
	}>();

	let title = $derived(data.title);
	let isSeries = $derived(title?.type === 'series');

	// Player state
	let isPlaying = $state(false);
	let progress = $state(data.progressPercent);
	let lastSavedProgress = $state(data.progressPercent);
	let volume = $state(0.8);
	let isMuted = $state(false);
	let isFullscreen = $state(false);
	let imageError = $state(false);

	// UI visibility
	let showControls = $state(true);
	let hideTimer: ReturnType<typeof setTimeout> | null = null;
	let nextEpisodeCancelled = $state(false);

	// Derived states for overlay visibility
	let showSkipIntro = $derived(isSeries && progress >= 3 && progress <= 10);
	let showNextEpisode = $derived(
		isSeries && progress >= 93 && data.nextEpisode !== null && !nextEpisodeCancelled
	);

	// Episode display info
	let episodeLabel = $derived(
		data.currentSeason && data.currentEpisode
			? `S${data.currentSeason.season_number}:E${data.currentEpisode.episode_number}`
			: ''
	);
	let episodeName = $derived(data.currentEpisode?.name ?? '');

	// Duration in minutes - for series, use episode duration if available
	let durationMinutes = $derived(
		isSeries && data.currentEpisode?.duration
			? data.currentEpisode.duration
			: (title?.duration ?? 120)
	);

	// Simulated playback: increment progress ~1%/sec when playing
	$effect(() => {
		if (!isPlaying || !title) return;

		const interval = setInterval(() => {
			if (progress < 100) {
				progress += 1;
			} else {
				isPlaying = false;
			}
		}, 1000);

		return () => clearInterval(interval);
	});

	// Auto-save progress every 10 seconds
	$effect(() => {
		if (!title) return;

		const interval = setInterval(() => {
			if (progress !== lastSavedProgress) {
				saveProgress();
			}
		}, 10000);

		return () => clearInterval(interval);
	});

	// Auto-hide controls after 3s of inactivity
	$effect(() => {
		if (!showControls) return;

		hideTimer = setTimeout(() => {
			if (isPlaying) {
				showControls = false;
			}
		}, 3000);

		return () => {
			if (hideTimer) clearTimeout(hideTimer);
		};
	});

	// Listen for fullscreen changes
	$effect(() => {
		const handler = () => {
			isFullscreen = !!document.fullscreenElement;
		};
		document.addEventListener('fullscreenchange', handler);
		return () => document.removeEventListener('fullscreenchange', handler);
	});

	async function saveProgress() {
		if (!title) return;
		lastSavedProgress = progress;
		try {
			await fetch('/api/watch-history', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					titleId: title.id,
					episodeId: data.currentEpisode?.id,
					progressPercent: progress
				})
			});
		} catch {
			// Silent fail for progress saves
		}
	}

	function revealControls() {
		showControls = true;
	}

	function togglePlay() {
		isPlaying = !isPlaying;
		revealControls();
	}

	function skipBack() {
		const step = (10 / (durationMinutes * 60)) * 100;
		progress = Math.max(0, progress - step);
		revealControls();
	}

	function skipForward() {
		const step = (10 / (durationMinutes * 60)) * 100;
		progress = Math.min(100, progress + step);
		revealControls();
	}

	function handleSeek(percent: number) {
		progress = Math.max(0, Math.min(100, percent));
		revealControls();
	}

	function handleVolumeChange(vol: number) {
		volume = vol;
		if (vol > 0) isMuted = false;
	}

	function toggleMute() {
		isMuted = !isMuted;
	}

	function toggleFullscreen() {
		if (document.fullscreenElement) {
			document.exitFullscreen();
		} else {
			document.documentElement.requestFullscreen();
		}
	}

	function handleSkipIntro() {
		progress = 12;
	}

	function handlePlayNext() {
		if (data.nextEpisode && title) {
			goto(`/watch/${title.id}?episode=${data.nextEpisode.episode.id}`);
		}
	}

	function handleCancelNext() {
		nextEpisodeCancelled = true;
	}

	function handleKeydown(e: KeyboardEvent) {
		// Don't capture keys when typing in inputs
		if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

		switch (e.key) {
			case ' ':
			case 'k':
			case 'K':
				e.preventDefault();
				togglePlay();
				break;
			case 'ArrowLeft':
				e.preventDefault();
				skipBack();
				break;
			case 'ArrowRight':
				e.preventDefault();
				skipForward();
				break;
			case 'ArrowUp':
				e.preventDefault();
				volume = Math.min(1, volume + 0.1);
				if (isMuted) isMuted = false;
				revealControls();
				break;
			case 'ArrowDown':
				e.preventDefault();
				volume = Math.max(0, volume - 0.1);
				revealControls();
				break;
			case 'f':
			case 'F':
				e.preventDefault();
				toggleFullscreen();
				break;
			case 'm':
			case 'M':
				e.preventDefault();
				toggleMute();
				revealControls();
				break;
			case 'Escape':
				if (document.fullscreenElement) {
					document.exitFullscreen();
				} else {
					history.back();
				}
				break;
		}
	}

	function handleVideoAreaTap() {
		if (!showControls) {
			showControls = true;
		} else {
			togglePlay();
		}
	}

	function handleImageError() {
		imageError = true;
	}
</script>

<svelte:head>
	<title>{title ? `Watch - ${title.name}` : 'Watch'} | Kflix</title>
</svelte:head>

<svelte:window onkeydown={handleKeydown} />

{#if !title}
	<div class="min-h-screen bg-black flex flex-col items-center justify-center">
		<p class="text-text-muted text-lg mb-4">Title not found</p>
		<a href="/" class="text-white hover:text-primary transition-colors">Go Home</a>
	</div>
{:else}
	<div
		class="fixed inset-0 bg-black flex flex-col select-none cursor-none"
		class:cursor-default={showControls}
		onmousemove={revealControls}
		role="application"
	>
		<!-- Top bar -->
		<div
			class="absolute top-0 left-0 right-0 z-30 flex items-center gap-4 px-4 py-4 bg-gradient-to-b from-black/70 to-transparent transition-opacity duration-300"
			class:opacity-0={!showControls}
			class:pointer-events-none={!showControls}
		>
			<button
				onclick={() => history.back()}
				class="text-white hover:text-text-muted transition-colors flex items-center gap-2"
			>
				<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
				</svg>
				<span class="text-sm font-medium">Back</span>
			</button>
			<h1 class="text-white text-base sm:text-lg font-semibold truncate">
				{title.name}
			</h1>
			{#if isSeries && episodeLabel}
				<span class="text-text-muted text-xs sm:text-sm hidden sm:inline">
					{episodeLabel} &mdash; {episodeName}
				</span>
			{/if}
		</div>

		<!-- Video area (mock: backdrop image) -->
		<div
			class="flex-1 relative"
			onclick={handleVideoAreaTap}
			onkeydown={(e) => { if (e.key === ' ' || e.key === 'Enter') togglePlay(); }}
			role="button"
			tabindex="0"
		>
			{#if imageError}
				<div class="w-full h-full bg-black flex items-center justify-center">
					<span class="text-text-muted">Video unavailable</span>
				</div>
			{:else}
				<img
					src={data.currentEpisode?.thumbnail_url || title.backdrop_url}
					alt={title.name}
					class="w-full h-full object-cover"
					onerror={handleImageError}
				/>
			{/if}

			<!-- Center play overlay when paused -->
			{#if !isPlaying && showControls}
				<div class="absolute inset-0 flex items-center justify-center bg-black/40">
					<div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
						<svg class="w-8 h-8 sm:w-10 sm:h-10 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
							<path d="M8 5v14l11-7z" />
						</svg>
					</div>
				</div>
			{/if}
		</div>

		<!-- Overlay: SkipIntro + NextEpisode positioned bottom-right above controls -->
		<div
			class="absolute bottom-24 right-4 z-40 flex flex-col items-end gap-3 sm:gap-4 transition-opacity duration-300"
			class:opacity-0={!showControls && !showSkipIntro && !showNextEpisode}
			class:pointer-events-none={!showControls && !showSkipIntro && !showNextEpisode}
		>
			{#if showSkipIntro}
				<SkipIntroButton visible={showSkipIntro} onSkip={handleSkipIntro} />
			{/if}

			{#if showNextEpisode}
				<NextEpisodeCountdown
					visible={showNextEpisode}
					nextEpisode={data.nextEpisode}
					titleId={title.id}
					onPlayNext={handlePlayNext}
					onCancel={handleCancelNext}
				/>
			{/if}
		</div>

		<!-- Bottom controls -->
		<div
			class="absolute bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-black/90 to-transparent pt-8 transition-opacity duration-300"
			class:opacity-0={!showControls}
			class:pointer-events-none={!showControls}
		>
			<SeekBar {progress} duration={durationMinutes} onSeek={handleSeek} />
			<VideoPlayerControls
				{isPlaying}
				{progress}
				duration={durationMinutes}
				{volume}
				{isMuted}
				{isFullscreen}
				onPlayPause={togglePlay}
				onSkipBack={skipBack}
				onSkipForward={skipForward}
				onVolumeChange={handleVolumeChange}
				onMuteToggle={toggleMute}
				onFullscreenToggle={toggleFullscreen}
			/>
		</div>
	</div>
{/if}
