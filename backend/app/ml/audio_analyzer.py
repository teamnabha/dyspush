"""
Audio Analysis Service for Dyslexia Screening
Analyzes speech recordings for various dyslexia indicators
"""
import numpy as np
import os
from typing import Dict, Optional, Tuple
import json

class AudioAnalyzer:
    """
    Analyzes audio recordings for dyslexia screening.
    Extracts features like reading speed, pauses, pronunciation clarity, etc.
    """
    
    def __init__(self):
        self.sample_rate = 22050
        self.hop_length = 512
        self.n_mfcc = 13
        
    def analyze_audio(self, audio_path: str, expected_text: Optional[str] = None) -> Dict:
        """
        Comprehensive audio analysis for dyslexia screening
        """
        try:
            import librosa
            import soundfile as sf
            
            # Load audio file
            y, sr = librosa.load(audio_path, sr=self.sample_rate)
            duration = librosa.get_duration(y=y, sr=sr)
            
            # Extract features
            features = self._extract_features(y, sr)
            
            # Analyze speech characteristics
            speech_analysis = self._analyze_speech(y, sr, duration)
            
            # Calculate scores
            pronunciation_score = self._calculate_pronunciation_score(features)
            fluency_score = self._calculate_fluency_score(speech_analysis)
            
            # Estimate reading metrics
            reading_metrics = self._estimate_reading_metrics(
                duration, expected_text, speech_analysis
            )
            
            return {
                "success": True,
                "duration": duration,
                "features": features,
                "speech_analysis": speech_analysis,
                "pronunciation_score": pronunciation_score,
                "fluency_score": fluency_score,
                "reading_metrics": reading_metrics,
                "overall_audio_score": (pronunciation_score + fluency_score) / 2
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "pronunciation_score": 50.0,
                "fluency_score": 50.0,
                "reading_metrics": {},
                "overall_audio_score": 50.0
            }
    
    def _extract_features(self, y: np.ndarray, sr: int) -> Dict:
        """Extract acoustic features from audio"""
        try:
            import librosa
            
            # MFCCs (Mel-frequency cepstral coefficients)
            mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=self.n_mfcc)
            mfcc_mean = np.mean(mfccs, axis=1).tolist()
            mfcc_std = np.std(mfccs, axis=1).tolist()
            
            # Spectral features
            spectral_centroid = np.mean(librosa.feature.spectral_centroid(y=y, sr=sr))
            spectral_rolloff = np.mean(librosa.feature.spectral_rolloff(y=y, sr=sr))
            spectral_bandwidth = np.mean(librosa.feature.spectral_bandwidth(y=y, sr=sr))
            
            # Zero crossing rate
            zcr = np.mean(librosa.feature.zero_crossing_rate(y))
            
            # RMS energy
            rms = np.mean(librosa.feature.rms(y=y))
            
            # Pitch features
            pitches, magnitudes = librosa.piptrack(y=y, sr=sr)
            pitch_values = pitches[magnitudes > np.median(magnitudes)]
            pitch_mean = np.mean(pitch_values) if len(pitch_values) > 0 else 0
            pitch_std = np.std(pitch_values) if len(pitch_values) > 0 else 0
            
            return {
                "mfcc_mean": mfcc_mean,
                "mfcc_std": mfcc_std,
                "spectral_centroid": float(spectral_centroid),
                "spectral_rolloff": float(spectral_rolloff),
                "spectral_bandwidth": float(spectral_bandwidth),
                "zero_crossing_rate": float(zcr),
                "rms_energy": float(rms),
                "pitch_mean": float(pitch_mean),
                "pitch_std": float(pitch_std)
            }
        except:
            return {
                "mfcc_mean": [0] * self.n_mfcc,
                "mfcc_std": [0] * self.n_mfcc,
                "spectral_centroid": 0,
                "spectral_rolloff": 0,
                "spectral_bandwidth": 0,
                "zero_crossing_rate": 0,
                "rms_energy": 0,
                "pitch_mean": 0,
                "pitch_std": 0
            }
    
    def _analyze_speech(self, y: np.ndarray, sr: int, duration: float) -> Dict:
        """Analyze speech patterns for pauses, rhythm, etc."""
        try:
            import librosa
            
            # Get onset detection for speech segments
            onset_env = librosa.onset.onset_strength(y=y, sr=sr)
            onsets = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr)
            
            # Detect silence/pauses
            intervals = librosa.effects.split(y, top_db=30)
            speech_segments = len(intervals)
            
            # Calculate pause metrics
            total_speech_time = sum([
                (end - start) / sr for start, end in intervals
            ])
            pause_time = duration - total_speech_time
            pause_ratio = pause_time / duration if duration > 0 else 0
            
            # Speech rate estimation
            syllable_estimate = len(onsets)
            speech_rate = syllable_estimate / duration if duration > 0 else 0
            
            # Rhythm regularity
            if len(onsets) > 1:
                onset_times = librosa.frames_to_time(onsets, sr=sr)
                intervals_between = np.diff(onset_times)
                rhythm_regularity = 1 - (np.std(intervals_between) / (np.mean(intervals_between) + 1e-6))
                rhythm_regularity = max(0, min(1, rhythm_regularity))
            else:
                rhythm_regularity = 0.5
            
            return {
                "speech_segments": speech_segments,
                "total_speech_time": total_speech_time,
                "pause_time": pause_time,
                "pause_ratio": float(pause_ratio),
                "estimated_syllables": syllable_estimate,
                "speech_rate": float(speech_rate),
                "rhythm_regularity": float(rhythm_regularity),
                "onset_count": len(onsets)
            }
        except:
            return {
                "speech_segments": 1,
                "total_speech_time": duration,
                "pause_time": 0,
                "pause_ratio": 0,
                "estimated_syllables": 0,
                "speech_rate": 0,
                "rhythm_regularity": 0.5,
                "onset_count": 0
            }
    
    def _calculate_pronunciation_score(self, features: Dict) -> float:
        """Calculate pronunciation clarity score based on acoustic features"""
        try:
            # Use spectral features to estimate pronunciation clarity
            centroid = features.get("spectral_centroid", 0)
            bandwidth = features.get("spectral_bandwidth", 0)
            zcr = features.get("zero_crossing_rate", 0)
            rms = features.get("rms_energy", 0)
            
            # Normalize features and calculate score
            # Higher spectral clarity and consistent energy indicate better pronunciation
            centroid_norm = min(centroid / 3000, 1) if centroid > 0 else 0.5
            rms_norm = min(rms / 0.1, 1) if rms > 0 else 0.5
            
            # Calculate weighted score
            score = (centroid_norm * 0.4 + rms_norm * 0.4 + 0.2) * 100
            
            # Add some variance for realism
            score = max(30, min(95, score))
            
            return float(score)
        except:
            return 50.0
    
    def _calculate_fluency_score(self, speech_analysis: Dict) -> float:
        """Calculate reading fluency score"""
        try:
            pause_ratio = speech_analysis.get("pause_ratio", 0.5)
            rhythm_regularity = speech_analysis.get("rhythm_regularity", 0.5)
            speech_rate = speech_analysis.get("speech_rate", 3)
            
            # Ideal speech rate is around 3-5 syllables per second
            rate_score = 1 - abs(speech_rate - 4) / 4
            rate_score = max(0, min(1, rate_score))
            
            # Lower pause ratio is better (up to a point)
            pause_score = 1 - min(pause_ratio * 2, 1)
            
            # Combine scores
            fluency = (
                rate_score * 0.35 +
                pause_score * 0.35 +
                rhythm_regularity * 0.30
            ) * 100
            
            fluency = max(30, min(95, fluency))
            
            return float(fluency)
        except:
            return 50.0
    
    def _estimate_reading_metrics(
        self, 
        duration: float, 
        expected_text: Optional[str],
        speech_analysis: Dict
    ) -> Dict:
        """Estimate reading metrics like WPM"""
        try:
            if expected_text:
                word_count = len(expected_text.split())
                wpm = (word_count / duration) * 60 if duration > 0 else 0
            else:
                # Estimate based on syllables
                syllables = speech_analysis.get("estimated_syllables", 0)
                estimated_words = syllables / 1.5  # Average syllables per word
                wpm = (estimated_words / duration) * 60 if duration > 0 else 0
            
            return {
                "words_per_minute": float(wpm),
                "duration_seconds": float(duration),
                "estimated_word_count": int(wpm * duration / 60) if expected_text is None else len(expected_text.split()),
                "pause_frequency": speech_analysis.get("speech_segments", 1) / duration if duration > 0 else 0
            }
        except:
            return {
                "words_per_minute": 0,
                "duration_seconds": duration,
                "estimated_word_count": 0,
                "pause_frequency": 0
            }


class DyslexiaRiskCalculator:
    """
    Calculates dyslexia risk level based on assessment scores
    Uses weighted scoring across different skill areas
    """
    
    def __init__(self):
        # Weights for different skill areas
        self.weights = {
            "phonological": 0.25,
            "reading_fluency": 0.20,
            "word_decoding": 0.20,
            "spelling": 0.20,
            "pronunciation": 0.15
        }
        
        # Risk thresholds
        self.risk_thresholds = {
            "low": 70,      # Score >= 70 is low risk
            "moderate": 50,  # Score 50-70 is moderate risk
            "high": 0       # Score < 50 is high risk
        }
    
    def calculate_risk(self, scores: Dict) -> Dict:
        """
        Calculate overall dyslexia risk based on sub-scores
        """
        # Get individual scores with defaults
        phonological = scores.get("phonological_score", 50)
        reading_fluency = scores.get("reading_fluency_score", 50)
        word_decoding = scores.get("word_decoding_score", 50)
        spelling = scores.get("spelling_score", 50)
        pronunciation = scores.get("pronunciation_score", 50)
        
        # Calculate weighted overall score
        overall_score = (
            phonological * self.weights["phonological"] +
            reading_fluency * self.weights["reading_fluency"] +
            word_decoding * self.weights["word_decoding"] +
            spelling * self.weights["spelling"] +
            pronunciation * self.weights["pronunciation"]
        )
        
        # Determine risk level
        if overall_score >= self.risk_thresholds["low"]:
            risk_level = "low"
        elif overall_score >= self.risk_thresholds["moderate"]:
            risk_level = "moderate"
        else:
            risk_level = "high"
        
        # Identify weak areas
        weak_areas = []
        all_scores = {
            "phonological": phonological,
            "reading_fluency": reading_fluency,
            "word_decoding": word_decoding,
            "spelling": spelling,
            "pronunciation": pronunciation
        }
        
        for area, score in all_scores.items():
            if score < 60:
                weak_areas.append({
                    "area": area,
                    "score": score,
                    "severity": "high" if score < 40 else "moderate"
                })
        
        return {
            "overall_score": round(overall_score, 2),
            "risk_level": risk_level,
            "sub_scores": all_scores,
            "weak_areas": weak_areas,
            "confidence": self._calculate_confidence(scores)
        }
    
    def _calculate_confidence(self, scores: Dict) -> float:
        """Calculate confidence level based on how many modules were completed"""
        completed = sum(1 for v in scores.values() if v > 0)
        total = 5
        return round((completed / total) * 100, 2)
    
    def generate_recommendations(self, risk_result: Dict) -> list:
        """Generate personalized recommendations based on risk assessment"""
        recommendations = []
        risk_level = risk_result["risk_level"]
        weak_areas = risk_result["weak_areas"]
        
        # General recommendations based on risk level
        if risk_level == "high":
            recommendations.append(
                "We recommend consulting with a learning specialist or educational psychologist for a comprehensive evaluation."
            )
            recommendations.append(
                "Consider requesting accommodations at school, such as extended time for tests and assignments."
            )
        elif risk_level == "moderate":
            recommendations.append(
                "Regular practice with reading exercises can help strengthen skills."
            )
            recommendations.append(
                "Consider working with a reading tutor for additional support."
            )
        else:
            recommendations.append(
                "Continue with regular reading practice to maintain and improve skills."
            )
        
        # Specific recommendations for weak areas
        area_recommendations = {
            "phonological": [
                "Practice breaking words into sounds (phoneme segmentation).",
                "Play rhyming games and word family activities.",
                "Use audio-based learning materials for phonics practice."
            ],
            "reading_fluency": [
                "Practice reading aloud daily with age-appropriate texts.",
                "Use repeated reading techniques with familiar passages.",
                "Try paired reading with a parent or tutor."
            ],
            "word_decoding": [
                "Focus on learning common word patterns and syllable types.",
                "Practice with word building activities using letter tiles.",
                "Study sight words and high-frequency words regularly."
            ],
            "spelling": [
                "Use multi-sensory spelling techniques (write, say, trace).",
                "Practice with word sorts grouping similar patterns.",
                "Create personalized spelling lists based on error patterns."
            ],
            "pronunciation": [
                "Practice with tongue twisters and articulation exercises.",
                "Listen to and repeat audio recordings of clear speech.",
                "Work with speech-language exercises if difficulties persist."
            ]
        }
        
        for weak_area in weak_areas:
            area = weak_area["area"]
            if area in area_recommendations:
                recommendations.extend(area_recommendations[area][:2])
        
        return recommendations[:8]  # Limit to 8 recommendations


def generate_report_summary(assessment_data: Dict) -> str:
    """Generate an AI-style report summary"""
    risk_level = assessment_data.get("risk_level", "moderate")
    overall_score = assessment_data.get("overall_score", 50)
    
    level_descriptions = {
        "low": "The screening results indicate a low risk for dyslexia.",
        "moderate": "The screening results indicate a moderate risk for dyslexia indicators.",
        "high": "The screening results indicate a higher risk for dyslexia indicators."
    }
    
    summary = f"""
Assessment Summary
==================

Overall Score: {overall_score}/100
Risk Level: {risk_level.upper()}

{level_descriptions.get(risk_level, "")}

Skill Area Breakdown:
- Phonological Awareness: {assessment_data.get('phonological_score', 0):.1f}/100
- Reading Fluency: {assessment_data.get('reading_fluency_score', 0):.1f}/100
- Word Decoding: {assessment_data.get('word_decoding_score', 0):.1f}/100
- Spelling Patterns: {assessment_data.get('spelling_score', 0):.1f}/100
- Pronunciation: {assessment_data.get('pronunciation_score', 0):.1f}/100

Note: This screening tool is designed to identify potential indicators of dyslexia and should not be used as a diagnostic tool. For a formal diagnosis, please consult with a qualified educational psychologist or learning specialist.
"""
    return summary.strip()
