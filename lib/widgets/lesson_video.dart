import 'package:flutter/material.dart';
import 'package:video_player/video_player.dart';

/// Plays a bundled, offline lesson video from assets/videos/[topicId].mp4.
///
/// [active] controls playback: in the feed only the card on screen plays.
/// With [showControls], you can tap the video to pause or play, scrub the bar,
/// replay from the start, and switch between normal and half speed.
/// If a video was not rendered for a topic, it shows nothing instead of failing.
class LessonVideo extends StatefulWidget {
  final String topicId;
  final bool active;
  final bool loop;
  final bool showControls;

  const LessonVideo({
    super.key,
    required this.topicId,
    this.active = true,
    this.loop = false,
    this.showControls = true,
  });

  @override
  State<LessonVideo> createState() => _LessonVideoState();
}

class _LessonVideoState extends State<LessonVideo> {
  VideoPlayerController? _controller;
  bool _failed = false;
  bool _slow = false;

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    final controller = VideoPlayerController.asset(
      'assets/videos/${widget.topicId}.mp4',
    );
    try {
      await controller.initialize();
      await controller.setLooping(widget.loop);
      await controller.setVolume(0); // silent by default, like a feed
      if (!mounted) {
        await controller.dispose();
        return;
      }
      setState(() => _controller = controller);
      _syncPlayback();
    } catch (_) {
      await controller.dispose();
      if (mounted) setState(() => _failed = true);
    }
  }

  @override
  void didUpdateWidget(covariant LessonVideo oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.active != widget.active) _syncPlayback();
  }

  void _syncPlayback() {
    final c = _controller;
    if (c == null) return;
    if (widget.active) {
      c.play();
    } else {
      c.pause();
    }
  }

  void _togglePlay() {
    final c = _controller;
    if (c == null) return;
    c.value.isPlaying ? c.pause() : c.play();
  }

  void _replay() {
    final c = _controller;
    if (c == null) return;
    c.seekTo(Duration.zero);
    c.play();
  }

  void _toggleSpeed() {
    final c = _controller;
    if (c == null) return;
    setState(() => _slow = !_slow);
    c.setPlaybackSpeed(_slow ? 0.5 : 1.0);
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_failed) return const SizedBox.shrink();
    final c = _controller;
    if (c == null) {
      return const AspectRatio(
        aspectRatio: 16 / 9,
        child: Center(child: CircularProgressIndicator()),
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: widget.showControls ? _togglePlay : null,
          child: AspectRatio(
            aspectRatio: c.value.aspectRatio,
            child: VideoPlayer(c),
          ),
        ),
        if (widget.showControls)
          ValueListenableBuilder<VideoPlayerValue>(
            valueListenable: c,
            builder: (context, value, _) => Padding(
              padding: const EdgeInsets.fromLTRB(4, 6, 4, 0),
              child: Row(
                children: [
                  IconButton(
                    tooltip: value.isPlaying ? 'Pause' : 'Play',
                    icon: Icon(
                      value.isPlaying ? Icons.pause : Icons.play_arrow,
                    ),
                    onPressed: _togglePlay,
                  ),
                  IconButton(
                    tooltip: 'Replay from start',
                    icon: const Icon(Icons.replay),
                    onPressed: _replay,
                  ),
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 6),
                      child: VideoProgressIndicator(
                        c,
                        allowScrubbing: true,
                        padding: const EdgeInsets.symmetric(vertical: 10),
                        colors: VideoProgressColors(
                          playedColor: Theme.of(context).colorScheme.primary,
                          bufferedColor: Colors.white24,
                          backgroundColor: Colors.white12,
                        ),
                      ),
                    ),
                  ),
                  TextButton(
                    onPressed: _toggleSpeed,
                    child: Text(_slow ? '0.5×' : '1×'),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}
