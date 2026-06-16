import React from "react";

export interface Character {
    id: string | number;
    name: string;
    identity: {
        occupation: string;
        description: string;
        appearance?: string;
        physical_features?: string;
        outfit?: string;
        aliases?: string[];
    };
    needs: {
        hunger: number;
        energy: number;
        social: number;
        stress: number;
        health?: number;
    };
    finance: {
        cash: number;
    };
    goal: {
        long_term: string;
        short_term: string;
        priority?: number;
        progress?: number;
        stage?: string;
        plan?: string[];
        current_step?: number;
    };
    current_state: {
        location_id: string;
        action: string;
        narrative: string;
        time_of_day: string;
        target_name?: string;
        repetition_count?: number;
        is_fainted?: boolean;
    };
    personality: string;
    interaction_style?: string;
    beliefs?: Record<string, number>;
    personality_stats?: {
        kindness: number;
        aggression: number;
        sociability: number;
        discipline: number;
        curiosity: number;
        anxiety: number;
        corruption: number;
    };
    memory: any[];
    relationships: Array<{
        target_id: string;
        target_name?: string;
        relation: string;
        relation_type?: "family" | "romantic" | "friend" | "rival" | "work" | "none";
        score: number;
        romance_score?: number;
        interaction_style?: string;
    }>;

    // Advanced Behavior
    primary_target_id?: string;
    decision_context?: {
        primary_drive: string;
        secondary_drive: string;
    };
    behavior_guidelines?: string[];
    action_strategies?: Record<string, string[]>;
    relationship_score_rules?: {
        low: string;
        medium: string;
        high: string;
    };
    avatar?: string;
    portrait_url?: string;
    wardrobe_style?: string;
    locked_portrait?: boolean;
    is_stationary?: boolean;
    inventory?: Record<string, {
        quantity: number;
        type?: string;
        effects?: Record<string, number>;
        side_effects?: Record<string, number>;
        [key: string]: any;
    }>;
}

export interface WorldEvent {
    id?: string;
    _id?: string;
    timestamp: number;
    created_at?: string;
    createdAt?: string;
    event: any;
}

export interface WorldState {
    time: number;
    time_of_day: string;
    weather: string;
    active_event?: string;
    locations?: any[];
}

export interface WorldContextRules {
    stability: { low: string; medium: string; high: string };
    tension: { low: string; medium: string; high: string };
    control: { low: string; medium: string; high: string };
}

export interface Faction {
    id: string;
    story_id: string | number;
    name: string;
    description: string;
    lore: string[];
    members: any[];
    is_secret: boolean;
    goals: string[];
}

export interface Story {
    id: string | number;
    _id?: any;
    name: string;
    theme: string;
    tone: string;
    description: string;
    world_state: {
        stability: number;
        tension: number;
        control: number;
    };
    world_context_rules: WorldContextRules;
    current_situation: string[];
    world_rules: {
        violence_allowed: boolean;
        law_enforcement_active: boolean;
        economy_enabled: boolean;
        morality_enforced: boolean;
        death_permanent: boolean;
        auto_wardrobe: boolean;
        enforce_location_privacy: boolean;
    };
    environment: {
        city: string;
        time_cycle: boolean;
        weather_cycle: boolean;
        month: string;
        time: string;
        weather: string;
        locations: string[];
    };
    character_ids: any[];
    ai_provider: string;
    art_style: string;
    simulation_status: string;
    grounded_mode: boolean;
    cover_image_url?: string;
    poster_landscape?: string;
    poster_portrait?: string;
    writing_style?: string;
    pov?: string;
    pacing?: string;
    last_summary?: {
        world_summary: string;
        character_summaries: Array<{ name: string; summary: string }>;
    };

}

export interface SimulationData {
    story: Story;
    world: {
        world_state: WorldState & {
            stability: number;
            tension: number;
            control: number;
        };
        current_situation?: string[];
        world_context_rules?: WorldContextRules;
        [key: string]: any;
    };
    characters: Character[];
    events: WorldEvent[];
    conversations: any[];
    factions: Faction[];
    story_name: string;
    theme: string;
    tone: string;
    ai_provider: string;
    art_style?: string;
    running: boolean;
    grounded_mode: boolean;
    last_summary?: {
        world_summary: string;
        character_summaries: Array<{ name: string; summary: string }>;
    };
}

export type AppTab = "main" | "summary" | "novel" | "scenes" | "comic" | "settings" | "manifest" | "locations" | "factions";
export type ResidentTab = "conversation" | "memory" | "behavior" | "comics";

export type ChatThreadMessage = {
    id: string;
    sender: string;
    text: string;
    timestamp?: number;
    createdAt?: string;
    isSelf: boolean;
    kind: "divine" | "conversation" | "meta";
    conversationId?: string;
    originalIndex?: number;
    eventId?: string;
    imageUrl?: string;
    picPrompt?: string;
    senderAvatar?: string;
    type?: string;
};

export type ChatThread = {
    key: string;
    type: "divine" | "partner" | "group";
    title: string;
    subtitle: string;
    partnerId?: string | number;
    partnerName?: string;
    messages: ChatThreadMessage[];
    lastTimestamp: number;
    avatar_url?: string;
    atmosphere?: {
        tension: number;
        cohesion: number;
        dominance: Record<string, number>;
    };
};

export interface ComicPanel {
    visual_description: string;
    dialogue: string;
    speaker: string;
    narrator_bridge?: string;
    layout: "wide" | "tall" | "square";
    image_url: string;
}

export interface ComicChapter {
    _id: string;
    story_id: string;
    chapter_title: string;
    panels: ComicPanel[];
    start_index: number;
    end_index: number;
    timestamp: string;
    type?: string;
    storyboard?: {
        type?: string;
        memory?: string;
        panels?: any[];
        chapter_title?: string;
    };
}
