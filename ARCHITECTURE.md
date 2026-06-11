# AI Video Transition Workbench — Product Architecture Document

**Product Name (codename):** TransitionBench  
**Version:** v1.0 MVP Design  
**Date:** 2026-06-12  
**Author:** Architecture Team  

---

## Table of Contents

1. [A. Information Architecture](#a-information-architecture)
2. [B. Page Structure](#b-page-structure)
3. [C. User Flow](#c-user-flow)
4. [D. Core Module Details](#d-core-module-details)
5. [E. Database Table Design](#e-database-table-design)
6. [F. API Design](#f-api-design)
7. [G. Frontend Component Tree](#g-frontend-component-tree)
8. [H. Backend Task Queue Design](#h-backend-task-queue-design)
9. [I. Model Adapter Abstraction](#i-model-adapter-abstraction)
10. [J. Prompt Template System Design](#j-prompt-template-system-design)
11. [K. AI Evaluator Design](#k-ai-evaluator-design)
12. [L. MVP Development Scope](#l-mvp-development-scope)
13. [M. Version Roadmap](#m-version-roadmap)

---

## A. Information Architecture

### Navigation Structure

```
TransitionBench
│
├── 🏠 Dashboard
│   ├── Project Overview (recent projects, stats, quick actions)
│   ├── Usage Summary (generation count, cost, storage)
│   └── Activity Feed (recent generations, team activity)
│
├── 📁 Projects
│   ├── Project List (with filters: status, date, model)
│   ├── Project Detail (single project workspace)
│   │   ├── Frames Tab (first/last frame management)
│   │   ├── Transitions Tab (selected transitions)
│   │   ├── Generation Tasks Tab (batch jobs)
│   │   ├── Results Tab (generated videos gallery)
│   │   └── Timeline Tab (simple sequence editor)
│   └── Create Project (wizard: name → frames → transitions → generate)
│
├── 🖼️ Asset Library
│   ├── All Assets (grid view with filters)
│   ├── Frames (first/last frame images)
│   ├── Generated Videos
│   ├── Upload (drag-and-drop zone)
│   └── Tags & Collections
│
├── 🎬 Transition Templates
│   ├── Template Gallery (categorized grid)
│   │   ├── Morphing (形变)
│   │   ├── Dissolve (溶解)
│   │   ├── Glitch (故障艺术)
│   │   ├── Particle (粒子)
│   │   ├── Smear (涂抹)
│   │   ├── 3D Camera (3D运镜)
│   │   ├── Light Leak (漏光)
│   │   └── Custom
│   ├── Template Detail (preview, params, usage stats)
│   └── Template Marketplace (shared/community templates)
│
├── ✨ Prompt Factory
│   ├── Prompt Editor (parameterized template editor)
│   ├── Prompt Library (saved/generated prompts)
│   ├── Prompt Collections / Favorites
│   ├── Auto-Generate (AI-assisted prompt generation)
│   └── Prompt History & Versions
│
├── ⚙️ Model Configuration
│   ├── Model Registry (all available models)
│   ├── API Key Management (per-model credentials)
│   ├── Model Settings (resolution, duration, fps defaults)
│   └── Cost Estimation (per-model pricing calculator)
│
├── 🎯 Generation Center
│   ├── New Batch Task (configure & submit)
│   ├── Task Queue (running, pending, completed tasks)
│   ├── Task Detail (progress, logs, intermediate results)
│   └── Result Wall / Gallery
│
├── 🏷️ Result Gallery
│   ├── All Results (filterable/sortable grid)
│   ├── AI Quality Scores (rated results)
│   ├── Compare Mode (side-by-side comparison)
│   └── Re-roll / Variant Generation
│
├── ✂️ Simple Timeline
│   ├── Timeline Editor (drag-and-drop sequence)
│   ├── Clip Trimming
│   ├── Transition Duration Control
│   └── Audio Track (BGM overlay)
│
├── 📤 Export Center
│   ├── Export Queue
│   ├── Format Settings (resolution, codec, bitrate)
│   └── Download History
│
├── 📊 Cost & Analytics
│   ├── Cost Dashboard (per-model, per-project, per-period)
│   ├── Generation Statistics
│   └── Budget Alerts
│
└── ⚙️ Settings
    ├── Account & Profile
    ├── Workspace Settings
    ├── Default Preferences
    └── API & Integration
```

### Information Hierarchy (3-Level Depth)

```
Level 1              Level 2                    Level 3
─────────────────────────────────────────────────────────────
Dashboard            Overview                   —
                     Activity Feed              —
                     Quick Actions              —

Projects             Project List               Create/Edit Project Modal
                     Project Workspace          Frames Manager
                                                Transitions Picker
                                                Batch Task Configurator
                                                Result Grid
                                                Timeline Editor

Asset Library        Browse                     Asset Detail (metadata, preview)
                     Upload                     Batch Upload
                     Collections                Collection Manager

Transition Templates Browse by Category         Template Detail
                     My Templates               Template Editor
                     Marketplace                Template Publish

Prompt Factory       Editor                     Parameter Configurator
                     Library                    Prompt Version History
                     Favorites                  Collection Manager

Model Config         Registry                   Model Detail & Settings
                     API Keys                   Key Vault
                     Cost Calc                  Pricing Table

Generation Center    Task List                  Task Detail / Logs
                     New Task                   Task Configurator Wizard
                     Result Wall                Result Compare

Simple Timeline      Editor                     Clip Properties
                                                Transition Settings

Export Center        Queue                      Export Detail
                     Settings                   Preset Manager

Analytics            Cost                       Report View
                     Usage                      Chart View

Settings             Account                    Profile Editor
                     Workspace                  Team Members
                     Preferences                Defaults Config
```

---

## B. Page Structure

### Full Page Map

```
Route                                Page Component              Layout
──────────────────────────────────────────────────────────────────────────
/                                    DashboardPage               AppLayout
/login                               LoginPage                   AuthLayout
/register                            RegisterPage                AuthLayout

/projects                            ProjectListPage             AppLayout
/projects/new                        ProjectCreatePage           AppLayout
/projects/[id]                       ProjectDetailPage           AppLayout
/projects/[id]/frames                FramesManagerPage           ProjectLayout
/projects/[id]/transitions           TransitionsPickerPage       ProjectLayout
/projects/[id]/generate              BatchGeneratePage           ProjectLayout
/projects/[id]/results               ProjectResultsPage          ProjectLayout
/projects/[id]/timeline              TimelineEditorPage          ProjectLayout

/assets                              AssetLibraryPage            AppLayout
/assets/upload                       AssetUploadPage             AppLayout
/assets/[id]                         AssetDetailPage             AppLayout

/templates                           TemplateGalleryPage         AppLayout
/templates/[id]                      TemplateDetailPage          AppLayout
/templates/marketplace               MarketplacePage             AppLayout
/templates/new                       TemplateCreatePage          AppLayout

/prompts                             PromptLibraryPage           AppLayout
/prompts/editor                      PromptEditorPage            AppLayout
/prompts/collections                 PromptCollectionsPage       AppLayout
/prompts/[id]                        PromptDetailPage            AppLayout

/models                              ModelRegistryPage           AppLayout
/models/[id]                         ModelDetailPage             AppLayout

/generate                            GenerationCenterPage        AppLayout
/generate/new                        NewBatchTaskPage            AppLayout
/generate/tasks                      TaskQueuePage               AppLayout
/generate/tasks/[id]                 TaskDetailPage              AppLayout

/gallery                             ResultGalleryPage           AppLayout
/gallery/compare                     CompareResultsPage          AppLayout

/timeline/[projectId]                SimpleTimelinePage          AppLayout

/export                              ExportCenterPage            AppLayout
/export/history                      ExportHistoryPage           AppLayout

/cost                                CostAnalyticsPage           AppLayout

/settings                            SettingsPage                AppLayout
/settings/keys                       ApiKeyManagementPage        AppLayout
/settings/workspace                  WorkspaceSettingsPage       AppLayout
```

### Layout Hierarchy

```
RootLayout
├── AuthLayout
│   ├── LoginPage
│   └── RegisterPage
│
└── AppLayout (sidebar + header + main)
    ├── DashboardPage
    ├── ProjectListPage
    ├── ProjectDetailPage
    ├── ── ProjectLayout (project nav tabs + main)
    │   ├── FramesManagerPage
    │   ├── TransitionsPickerPage
    │   ├── BatchGeneratePage
    │   ├── ProjectResultsPage
    │   └── TimelineEditorPage
    ├── AssetLibraryPage
    ├── TemplateGalleryPage
    ├── PromptLibraryPage
    ├── ModelRegistryPage
    ├── GenerationCenterPage
    ├── ResultGalleryPage
    ├── ExportCenterPage
    ├── CostAnalyticsPage
    └── SettingsPage
```

---

## C. User Flow

### Core User Journey: First-Time Creator

```
1. LANDING / ONBOARDING
   │  Login → Dashboard (empty state with guided tour)
   │
2. CREATE FIRST PROJECT
   │  Click "New Project" → Name project → Confirm
   │
3. UPLOAD FRAMES
   │  Upload first frame (start image) → Upload last frame (end image)
   │  └─ Drag-and-drop or file picker
   │  └─ Auto-detect image dimensions, format validation
   │
4. SELECT TRANSITION TEMPLATE
   │  Browse categorized templates → Preview transition effect (mock)
   │  └─ Select "Morphing - Smooth" template
   │  └─ See template description and example
   │
5. GENERATE PROMPT
   │  Prompt Factory auto-generates prompt from:
   │  └─ Transition type + Frame descriptions + Style preferences
   │  └─ User reviews/edits prompt → Saves to collection
   │
6. CONFIGURE MODEL
   │  Select AI model from registry (mock provider for MVP)
   │  └─ Set resolution: 1080x1920 (portrait for Douyin)
   │  └─ Set duration: 3s
   │  └─ Set FPS: 24
   │
7. SUBMIT GENERATION
   │  Click "Generate" → Task appears in queue
   │  └─ Progress bar updates in real-time (SSE/WebSocket)
   │  └─ Mock: returns pre-baked result after 3s delay
   │
8. REVIEW RESULTS
   │  Result Wall shows generated video(s)
   │  └─ Play video inline
   │  └─ AI Quality Score displayed (mock: 8.5/10)
   │  └─ Compare variants side-by-side
   │
9. RE-ROLL (if needed)
   │  Click "Generate Variant" → New task with same config
   │  └─ Slight prompt variation (temperature, seed change)
   │
10. TIMELINE & EXPORT
    │  Open Simple Timeline → Arrange clips in sequence
    │  └─ Set transition duration between clips
    │  └─ Click "Export" → FFmpeg concatenation → Download MP4
```

### Power User Flow: Batch Generation

```
1. SELECT MULTIPLE FRAME PAIRS
   │  Asset Library → Multi-select frame sets
   │
2. BULK SELECT TRANSITIONS
   │  Apply same template to all pairs, OR
   │  Assign different templates per pair (matrix mode)
   │
3. MULTI-MODEL BATCH
   │  Select 3 models simultaneously
   │  └─ Each pair × each model = N×M generation tasks
   │  └─ Auto-cost estimate displayed before confirmation
   │
4. BATCH SUBMIT
   │  All tasks queued in parallel (with concurrency limit)
   │  └─ Monitor all in unified Task Queue view
   │
5. BATCH REVIEW
   │  Result Wall grouped by frame-pair → model
   │  └─ Compare same transition across models
   │  └─ Pick best result per pair → Add to timeline → Export
```

### Template Creator Flow

```
1. CREATE CUSTOM TEMPLATE
   │  Template Editor → Define transition type + parameters
   │
2. WRITE PARAMETERIZED PROMPT
   │  "A seamless {transition_style} transition from {first_frame_desc}
   │   to {last_frame_desc}, {quality_keywords}, {style_modifiers}"
   │
3. TEST WITH SAMPLE FRAMES
   │  Preview → Quick generation with mock frames → Review prompt output
   │
4. PUBLISH TO MARKETPLACE
   │  Add tags, category, description, preview GIF
   │  └─ Available to team or public community
```

---

## D. Core Module Details

### D.1 Project Center

**Purpose:** Organize all work into projects. A project is a container for frames, transitions, generation tasks, and results.

**Key Features:**
- CRUD operations on projects
- Project status tracking: `draft → in_progress → review → completed → archived`
- Metadata: title, description, target platform (douyin/xiaohongshu/other), aspect ratio, tags
- Project-level cost aggregation
- Duplicate project (clone frames + transitions, not results)
- Soft delete with 30-day recovery

**Data Flow:**
```
User → Create Project → [Projects Table]
     → Add Frames → [Assets Table] ← FK project_id
     → Select Transitions → [ProjectTransitions join table]
     → Generate → [GenerationTasks Table]
     → Results → [GenerationResults Table]
     → Export → [Exports Table]
```

### D.2 Asset Library

**Purpose:** Central repository for all uploaded images, generated videos, and exported files.

**Key Features:**
- Drag-and-drop upload with preview
- Supported formats: PNG, JPG, WEBP (input); MP4, WebM, MOV (output)
- Auto-thumbnail generation
- Asset tagging and collections (user-defined groupings)
- Metadata extraction: dimensions, file size, color profile, EXIF
- Usage tracking: which projects/tasks reference this asset
- Storage quota per workspace
- Batch operations: delete, tag, move to collection

**Storage Strategy:**
```
MVP:    Local filesystem (./storage/{workspace_id}/)
Phase2: S3-compatible object storage (R2/MinIO/OSS)
        └─ Presigned URLs for secure upload/download
        └─ CDN for public assets (marketplace templates)
```

### D.3 First/Last Frame Upload

**Purpose:** Dedicated upload flow optimized for the pair-based transition workflow.

**Key Features:**
- Side-by-side upload zone (left: first frame, right: last frame)
- Image validation: min 512px, max 4096px, aspect ratio warning
- Auto-resize/crop to target aspect ratio
- Frame description: optional text field describing frame content (feeds prompt factory)
- Frame ordering: swap first/last, reorder within project
- Quick preview: hover to see full-resolution
- Batch upload: upload multiple pairs via CSV mapping or sequential naming convention

### D.4 Transition Template Library

**Purpose:** Curated collection of transition effect templates, each defining a transition style with its parameterized prompt and default settings.

**Template Schema:**
```typescript
interface TransitionTemplate {
  id: string;
  name: string;                    // "Smooth Morphing"
  category: TransitionCategory;    // "morphing"
  description: string;
  promptTemplate: string;          // "A {style} morphing transition..."
  parameters: TemplateParameter[]; // [{name: "style", type: "select", options: [...]}]
  defaultModelSettings: ModelSettings;
  previewVideoUrl?: string;
  tags: string[];
  version: number;
  author: string;
  visibility: 'private' | 'workspace' | 'public';
  usageCount: number;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

enum TransitionCategory {
  MORPHING = 'morphing',
  DISSOLVE = 'dissolve',
  GLITCH = 'glitch',
  PARTICLE = 'particle',
  SMEAR = 'smear',
  CAMERA_3D = 'camera_3d',
  LIGHT_LEAK = 'light_leak',
  CUSTOM = 'custom',
}
```

### D.5 Prompt Factory

**Purpose:** The intelligent engine that generates, manages, and optimizes prompts for AI video generation models.

**Architecture:**
```
┌─────────────────────────────────────────────────────┐
│                  PROMPT FACTORY                      │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │ Template  │  │  Frame   │  │ Style Preferences │  │
│  │ Parser    │→ │ Analyzer │← │ (User Settings)   │  │
│  └──────────┘  └──────────┘  └──────────────────┘  │
│       ↓              ↓                               │
│  ┌──────────────────────────────────────────────┐   │
│  │         Prompt Composer Engine                │   │
│  │  - Parameter substitution                     │   │
│  │  - Model-specific formatting                  │   │
│  │  - Quality keyword injection                   │   │
│  │  - Negative prompt generation                  │   │
│  └──────────────────────────────────────────────┘   │
│       ↓                                              │
│  ┌──────────────────────────────────────────────┐   │
│  │         Prompt Output                          │   │
│  │  { finalizedPrompt, negativePrompt,           │   │
│  │    modelSpecificVariants, metadata }           │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

**Key Features:**
- Template variable interpolation: `{first_frame_desc}`, `{last_frame_desc}`, `{style}`, `{quality}`
- Model-aware formatting: converts generic prompt to model-specific format
- Auto-enhancement: injects quality keywords optimized per model
- Version history: every generated prompt is versioned
- Batch generation: generate prompts for all frame pairs at once
- Prompt A/B testing: generate 2-3 prompt variants per transition
- Save to collection with tags and notes
- One-click reuse: apply saved prompt to new frame pair

### D.6 Multi-Model Configuration

**Purpose:** Manage connections to multiple AI video generation APIs with unified interface.

**Supported Models (Phased):**
| Phase   | Models                                                    |
|---------|-----------------------------------------------------------|
| MVP     | Mock Provider (simulated generation)                      |
| Phase 2 | Seedance 2.0, Kling, Jimeng                              |
| Phase 3 | Wanx, Runway Gen-3, Pika 2.0                             |
| Phase 4 | Veo, Sora, custom fine-tuned models                      |

**Configuration per Model:**
- API endpoint URL
- API key (encrypted at rest)
- Rate limits and concurrency caps
- Supported capabilities: `image-to-video`, `text-to-video`, `image-to-image`
- Supported resolutions and aspect ratios
- Max duration, FPS options
- Cost per generation (per second, per resolution tier)
- Webhook URL for async callbacks (fallback to polling)

### D.7 Batch Generation Tasks

**Purpose:** Submit and manage multiple AI generation requests as a coordinated batch.

**Task Model:**
```
BatchJob
  ├── N × GenerationTask
  │     ├── frame_pair_id
  │     ├── model_id
  │     ├── prompt_id
  │     ├── status: pending → queued → running → completed|failed
  │     ├── progress: 0-100%
  │     └── result: video_url, thumbnail_url, metadata
  └── Batch settings: concurrency, retry policy, notification
```

**Key Features:**
- Configurable concurrency (1-10 parallel generations)
- Auto-retry on failure (max 3 attempts, exponential backoff)
- Progress tracking with SSE (Server-Sent Events)
- Pause/Resume/Cancel batch
- Estimated completion time
- Cost estimation before submission
- Email/In-app notification on completion
- Batch-level download (ZIP all results)

### D.8 Result Wall / Gallery

**Purpose:** Visual gallery for browsing, comparing, and selecting generated transition videos.

**Key Features:**
- Masonry/Grid layout with lazy-loaded video thumbnails
- Inline video playback on hover
- Sort by: date, AI quality score, duration, model, transition type
- Filter by: model, project, status, score range
- Multi-select mode for batch operations (download, add to timeline, delete)
- Side-by-side comparison (2-4 videos synced playback)
- Quick actions: download, add to timeline, re-roll, favorite

### D.9 AI Quality Evaluation

**Purpose:** Automated quality scoring of generated transition videos.

**Evaluation Dimensions (scored 0-10 each):**
```
Overall Score = weighted average of:
├── Temporal Coherence (25%):   Smoothness of motion, no flickering
├── Transition Quality (30%):    How well the transition executes
├── Visual Fidelity (20%):       Sharpness, resolution, artifacts
├── Prompt Adherence (15%):      How well video matches the prompt
└── Aesthetic Appeal (10%):      Subjective visual quality
```

**Evaluation Pipeline:**
```
Generated Video
     │
     ├──→ Frame Extraction (FFmpeg: keyframes at 0.5s intervals)
     │
     ├──→ Temporal Analysis
     │    └─ Optical flow consistency between consecutive frames
     │    └─ Scene change detection (should be 1 smooth transition)
     │
     ├──→ Visual Quality Analysis
     │    └─ Laplacian variance (sharpness)
     │    └─ Color histogram consistency
     │    └─ Compression artifact detection
     │
     ├──→ CLIP Score (Prompt Adherence)
     │    └─ Frame embeddings vs prompt text embedding
     │    └─ Cosine similarity averaged across keyframes
     │
     └──→ Aesthetic Model (optional, Phase 2)
          └─ Pre-trained aesthetic scoring model (LAION aesthetic predictor)
```

**MVP Implementation:** Mock scores with configurable ranges per model. Phase 2 introduces real CLIP-based scoring.

### D.10 Re-roll / Variant Generation

**Purpose:** Generate alternative versions of a transition with controlled variation.

**Variation Strategies:**
1. **Seed Variation:** Same prompt, different random seed → different output
2. **Prompt Perturbation:** Slight prompt rewording (±10% token variation)
3. **Style Shift:** Apply different style modifier from preset list
4. **Model Switch:** Same prompt, different model
5. **Parameter Sweep:** Vary guidance scale, motion strength, etc.

**UI Flow:**
```
Result Card → "Re-roll" button
  → Quick Re-roll: same config, new seed (1-click)
  → Custom Re-roll: adjust parameters, then generate
  → Batch Re-roll: generate N variants simultaneously
```

### D.11 Simple Timeline

**Purpose:** Lightweight multi-clip sequencer for arranging generated transitions into a final video.

**Data Model:**
```typescript
interface Timeline {
  id: string;
  projectId: string;
  tracks: TimelineTrack[];
  settings: TimelineSettings;
}

interface TimelineTrack {
  id: string;
  type: 'video' | 'audio';
  clips: TimelineClip[];
  muted: boolean;
  volume: number;
}

interface TimelineClip {
  id: string;
  sourceAssetId: string;    // reference to generated video
  trackId: string;
  startTime: number;         // seconds from timeline start
  duration: number;          // clip duration after trim
  trimStart: number;         // trim from beginning (seconds)
  trimEnd: number;           // trim from end (seconds)
  transition?: ClipTransition; // transition INTO this clip
  effects: ClipEffect[];
}

interface ClipTransition {
  type: 'crossfade' | 'fade_in' | 'fade_out' | 'cut';
  duration: number; // seconds
}
```

**Key Features:**
- Drag-and-drop clip ordering
- Trimming handles on clip edges
- Crossfade transitions between clips
- Single BGM audio track (upload or from library)
- Timeline zoom (horizontal scale)
- Playhead with real-time preview
- Snap-to-grid and snap-to-clip-edge
- Export timeline to FFmpeg command

**MVP Scope:** Single video track + single audio track. No keyframes, no effects beyond crossfade.

### D.12 Video Export

**Purpose:** Render the timeline or single results to downloadable MP4 files.

**Export Pipeline:**
```
Timeline JSON → Export Job (DB record)
  → FFmpeg concat demuxer for video segments
  → Apply transitions (xfade filter)
  → Overlay audio track
  → Encode to target format
  → Upload to object storage
  → Generate download URL (presigned)
  → Notify user
```

**Export Settings:**
- Resolution presets: 1080x1920 (Douyin), 1080x1080 (Instagram), 1920x1080 (YouTube Shorts)
- Codec: H.264 (MVP), H.265/AV1 (Phase 2)
- Bitrate: auto (based on resolution) or custom
- Frame rate: 24, 30, 60 fps
- Watermark: optional text/image overlay (Phase 2)

### D.13 Prompt Collection / Favorites

**Purpose:** Personal library of saved prompts for reuse and sharing.

**Features:**
- Save generated prompts with name, tags, notes
- Organize into collections/folders
- Search across all saved prompts
- Version tracking: see how a prompt evolved
- One-click "Apply to Project": fills prompt into current generation task
- Team sharing within workspace (Phase 2)

### D.14 Template Marketplace

**Purpose:** Community-driven marketplace for transition templates.

**Features:**
- Publish templates with preview video, description, tags
- Browse by category, popularity, rating
- Rating and review system
- Install template to "My Templates" with one click
- Template Analytics for authors: usage count, average rating, revenue (Phase 3)
- Featured/curated section
- Abuse reporting

**MVP Scope:** Read-only gallery of pre-built templates. Publishing comes in Phase 2.

### D.15 Cost Tracking

**Purpose:** Granular cost visibility across models, projects, and time periods.

**Features:**
- Per-generation cost recording (based on model pricing)
- Project-level cost aggregation
- Daily/Weekly/Monthly cost charts
- Model cost comparison table
- Budget limits with alerts (soft/hard caps)
- Cost estimation before batch submission
- Export cost reports (CSV)

**Cost Record:**
```typescript
interface GenerationCost {
  generationTaskId: string;
  modelId: string;
  baseCost: number;        // model base price
  resolutionMultiplier: number;
  durationMultiplier: number;
  totalCost: number;
  currency: string;        // 'USD' | 'CNY'
  billedAt: Date;
}
```

---

## E. Database Table Design

### Entity-Relationship Diagram (Conceptual)

```
User ──< Workspace ──< Project ──< ProjectFramePair
                                         │
Project ──< ProjectTransition (join) >── TransitionTemplate
                                         │
ProjectFramePair ──< GenerationTask >── GenerationResult
                       │                     │
GenerationTask >── PromptRecord            AIEvaluation
                       │
GenerationTask >── ModelConfig
                       │
GenerationTask >── GenerationCost

Project ──< Timeline ──< TimelineTrack ──< TimelineClip
Project ──< ExportJob
User ──< PromptCollection ──< PromptCollectionItem
User ──< ApiKey
TransitionTemplate ──< TemplateReview
Asset ──< AssetCollection (join) >── Collection
```

### Prisma Schema (Core Tables)

```prisma
// ==================== AUTH & WORKSPACE ====================

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  avatarUrl     String?
  passwordHash  String    @map("password_hash")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  workspaces    WorkspaceMember[]
  apiKeys       ApiKey[]
  promptCollections PromptCollection[]
  templateReviews  TemplateReview[]

  @@map("users")
}

model Workspace {
  id            String    @id @default(cuid())
  name          String
  slug          String    @unique
  plan          Plan      @default(FREE)
  storageLimit  BigInt    @default(10737418240) @map("storage_limit") // 10GB
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  members       WorkspaceMember[]
  projects      Project[]
  assets        Asset[]
  templates     TransitionTemplate[]
  apiKeys       ApiKey[]

  @@map("workspaces")
}

model WorkspaceMember {
  id            String    @id @default(cuid())
  workspaceId   String    @map("workspace_id")
  userId        String    @map("user_id")
  role          MemberRole @default(MEMBER)
  joinedAt      DateTime  @default(now()) @map("joined_at")

  workspace     Workspace @relation(fields: [workspaceId], references: [id])
  user          User      @relation(fields: [userId], references: [id])

  @@unique([workspaceId, userId])
  @@map("workspace_members")
}

enum Plan {
  FREE
  PRO
  TEAM
  ENTERPRISE
}

enum MemberRole {
  OWNER
  ADMIN
  MEMBER
  VIEWER
}

// ==================== PROJECT ====================

model Project {
  id            String        @id @default(cuid())
  workspaceId   String        @map("workspace_id")
  title         String
  description   String?
  status        ProjectStatus @default(DRAFT)
  targetPlatform String?      @map("target_platform") // douyin, xiaohongshu, etc.
  aspectRatio   String        @default("9:16") @map("aspect_ratio")
  tags          String[]      @default([])
  createdAt     DateTime      @default(now()) @map("created_at")
  updatedAt     DateTime      @updatedAt @map("updated_at")
  deletedAt     DateTime?     @map("deleted_at") // soft delete

  workspace     Workspace       @relation(fields: [workspaceId], references: [id])
  framePairs    ProjectFramePair[]
  transitions   ProjectTransition[]
  generationTasks GenerationTask[]
  timeline      Timeline?
  exportJobs    ExportJob[]

  @@index([workspaceId, status])
  @@map("projects")
}

enum ProjectStatus {
  DRAFT
  IN_PROGRESS
  REVIEW
  COMPLETED
  ARCHIVED
}

// ==================== ASSETS & FRAMES ====================

model Asset {
  id            String    @id @default(cuid())
  workspaceId   String    @map("workspace_id")
  filename      String
  originalName  String    @map("original_name")
  mimeType      String    @map("mime_type")
  type          AssetType
  size          BigInt
  width         Int?
  height        Int?
  duration      Float?    // seconds, for video assets
  storagePath   String    @map("storage_path")
  thumbnailPath String?   @map("thumbnail_path")
  metadata      Json?     // EXIF, color profile, etc.
  tags          String[]  @default([])
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  deletedAt     DateTime? @map("deleted_at")

  workspace     Workspace         @relation(fields: [workspaceId], references: [id])
  framePairsAsFirst  ProjectFramePair[] @relation("firstFrame")
  framePairsAsLast   ProjectFramePair[] @relation("lastFrame")
  generationResults   GenerationResult[]
  timelineClips       TimelineClip[]
  collectionItems     AssetCollectionItem[]

  @@index([workspaceId, type])
  @@map("assets")
}

enum AssetType {
  IMAGE
  VIDEO
  AUDIO
  OTHER
}

model Collection {
  id            String    @id @default(cuid())
  workspaceId   String    @map("workspace_id")
  name          String
  description   String?
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  workspace     Workspace              @relation(fields: [workspaceId], references: [id])
  items         AssetCollectionItem[]

  @@map("collections")
}

model AssetCollectionItem {
  id            String    @id @default(cuid())
  collectionId  String    @map("collection_id")
  assetId       String    @map("asset_id")
  addedAt       DateTime  @default(now()) @map("added_at")

  collection    Collection @relation(fields: [collectionId], references: [id])
  asset         Asset      @relation(fields: [assetId], references: [id])

  @@unique([collectionId, assetId])
  @@map("asset_collection_items")
}

// ==================== FRAME PAIRS & TRANSITIONS ====================

model ProjectFramePair {
  id            String    @id @default(cuid())
  projectId     String    @map("project_id")
  firstFrameId  String    @map("first_frame_id")
  lastFrameId   String    @map("last_frame_id")
  sortOrder     Int       @default(0) @map("sort_order")
  firstFrameDesc String?  @map("first_frame_desc") // user-provided description
  lastFrameDesc  String?  @map("last_frame_desc")
  createdAt     DateTime  @default(now()) @map("created_at")

  project       Project   @relation(fields: [projectId], references: [id])
  firstFrame    Asset     @relation("firstFrame", fields: [firstFrameId], references: [id])
  lastFrame     Asset     @relation("lastFrame", fields: [lastFrameId], references: [id])
  generationTasks GenerationTask[]

  @@index([projectId, sortOrder])
  @@map("project_frame_pairs")
}

model TransitionTemplate {
  id              String    @id @default(cuid())
  workspaceId     String?   @map("workspace_id") // null for system/default templates
  name            String
  category        TransitionCategory
  description     String?
  promptTemplate  String    @map("prompt_template") // the parameterized template
  parameters      Json      @default("[]") // [{name, type, label, options, default}]
  defaultModelSettings Json @default("{}") @map("default_model_settings")
  previewVideoUrl String?   @map("preview_video_url")
  previewGifUrl   String?   @map("preview_gif_url")
  tags            String[]  @default([])
  version         Int       @default(1)
  visibility      Visibility @default(PRIVATE)
  usageCount      Int       @default(0) @map("usage_count")
  avgRating       Float     @default(0) @map("avg_rating")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  workspace       Workspace?            @relation(fields: [workspaceId], references: [id])
  projectTransitions ProjectTransition[]
  promptRecords   PromptRecord[]
  reviews         TemplateReview[]

  @@index([category, visibility])
  @@map("transition_templates")
}

enum TransitionCategory {
  MORPHING
  DISSOLVE
  GLITCH
  PARTICLE
  SMEAR
  CAMERA_3D
  LIGHT_LEAK
  CUSTOM
}

enum Visibility {
  PRIVATE
  WORKSPACE
  PUBLIC
}

model ProjectTransition {
  id            String    @id @default(cuid())
  projectId     String    @map("project_id")
  templateId    String    @map("template_id")
  framePairId   String    @map("frame_pair_id")
  parameterValues Json?   @map("parameter_values") // user-customized parameter values

  project       Project             @relation(fields: [projectId], references: [id])
  template      TransitionTemplate  @relation(fields: [templateId], references: [id])
  framePair     ProjectFramePair    @relation(fields: [framePairId], references: [id])

  @@unique([projectId, framePairId, templateId])
  @@map("project_transitions")
}

// ==================== MODEL CONFIG ====================

model ModelConfig {
  id              String    @id @default(cuid())
  slug            String    @unique  // "seedance-2.0", "kling", "mock"
  displayName     String    @map("display_name")
  provider        String    // "seedance", "kling", "jimeng", "runway", "pika", "mock"
  apiBaseUrl      String?   @map("api_base_url")
  capabilities    Json      @default("[]") // ["image-to-video", "text-to-video"]
  supportedResolutions Json @default("[]") @map("supported_resolutions")
  maxDuration     Float     @default(10) @map("max_duration")
  maxFps          Int       @default(30) @map("max_fps")
  pricingPerSecond Float?   @map("pricing_per_second")
  pricingPerGen   Float?    @map("pricing_per_gen") // flat fee per generation
  currency        String    @default("USD")
  isEnabled       Boolean   @default(true) @map("is_enabled")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  apiKeys         ApiKey[]
  generationTasks GenerationTask[]

  @@map("model_configs")
}

model ApiKey {
  id            String    @id @default(cuid())
  workspaceId   String     @map("workspace_id")
  userId        String     @map("user_id")
  modelConfigId String     @map("model_config_id")
  keyHash       String     @map("key_hash") // encrypted API key
  keyHint       String?    @map("key_hint") // last 4 chars for display
  isActive      Boolean    @default(true) @map("is_active")
  createdAt     DateTime   @default(now()) @map("created_at")
  updatedAt     DateTime   @updatedAt @map("updated_at")

  workspace     Workspace  @relation(fields: [workspaceId], references: [id])
  user          User       @relation(fields: [userId], references: [id])
  modelConfig   ModelConfig @relation(fields: [modelConfigId], references: [id])

  @@unique([workspaceId, modelConfigId])
  @@map("api_keys")
}

// ==================== PROMPTS ====================

model PromptRecord {
  id            String    @id @default(cuid())
  projectId     String?   @map("project_id")
  templateId    String?   @map("template_id")
  modelConfigId String?   @map("model_config_id")
  framePairId   String?   @map("frame_pair_id")
  promptText    String    @map("prompt_text")
  negativePrompt String?  @map("negative_prompt")
  parameters    Json?     // the resolved parameter values used
  modelSpecific Json?     @map("model_specific") // model-formatted variant
  version       Int       @default(1)
  createdAt     DateTime  @default(now()) @map("created_at")

  project       Project?             @relation(fields: [projectId], references: [id])
  template      TransitionTemplate?  @relation(fields: [templateId], references: [id])
  modelConfig   ModelConfig?         @relation(fields: [modelConfigId], references: [id])
  framePair     ProjectFramePair?    @relation(fields: [framePairId], references: [id])
  generationTasks GenerationTask[]
  collectionItems  PromptCollectionItem[]

  @@index([projectId])
  @@map("prompt_records")
}

model PromptCollection {
  id            String    @id @default(cuid())
  userId        String    @map("user_id")
  name          String
  description   String?
  isDefault     Boolean   @default(false) @map("is_default") // auto-save collection
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  user          User                     @relation(fields: [userId], references: [id])
  items         PromptCollectionItem[]

  @@map("prompt_collections")
}

model PromptCollectionItem {
  id            String    @id @default(cuid())
  collectionId  String    @map("collection_id")
  promptId      String    @map("prompt_id")
  note          String?   // user's note about why they saved this
  addedAt       DateTime  @default(now()) @map("added_at")

  collection    PromptCollection @relation(fields: [collectionId], references: [id])
  prompt        PromptRecord     @relation(fields: [promptId], references: [id])

  @@unique([collectionId, promptId])
  @@map("prompt_collection_items")
}

// ==================== GENERATION TASKS ====================

model BatchJob {
  id            String    @id @default(cuid())
  projectId     String    @map("project_id")
  status        BatchStatus @default(PENDING)
  concurrency   Int       @default(3)
  retryPolicy   Json      @default("{\"maxRetries\":3,\"backoffMs\":5000}") @map("retry_policy")
  totalTasks    Int       @default(0) @map("total_tasks")
  completedTasks Int      @default(0) @map("completed_tasks")
  failedTasks   Int       @default(0) @map("failed_tasks")
  estimatedCost Float?    @map("estimated_cost")
  actualCost    Float?    @map("actual_cost")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  completedAt   DateTime? @map("completed_at")

  project       Project           @relation(fields: [projectId], references: [id])
  tasks         GenerationTask[]

  @@index([projectId, status])
  @@map("batch_jobs")
}

enum BatchStatus {
  PENDING
  RUNNING
  PAUSED
  COMPLETED
  PARTIALLY_COMPLETED
  FAILED
  CANCELLED
}

model GenerationTask {
  id            String    @id @default(cuid())
  batchJobId    String    @map("batch_job_id")
  projectId     String    @map("project_id")
  framePairId   String    @map("frame_pair_id")
  modelConfigId String    @map("model_config_id")
  promptId      String    @map("prompt_id")
  status        TaskStatus @default(PENDING)
  progress      Int       @default(0) // 0-100
  priority      Int       @default(0)
  retryCount    Int       @default(0) @map("retry_count")
  modelTaskId   String?   @map("model_task_id") // external model's task ID
  modelResponse Json?     @map("model_response") // raw API response
  errorMessage  String?   @map("error_message")
  seed          Int?
  settings      Json      @default("{}") // resolution, duration, fps overrides
  startedAt     DateTime? @map("started_at")
  completedAt   DateTime? @map("completed_at")
  createdAt     DateTime  @default(now()) @map("created_at")

  batchJob      BatchJob          @relation(fields: [batchJobId], references: [id])
  project       Project           @relation(fields: [projectId], references: [id])
  framePair     ProjectFramePair  @relation(fields: [framePairId], references: [id])
  modelConfig   ModelConfig       @relation(fields: [modelConfigId], references: [id])
  prompt        PromptRecord      @relation(fields: [promptId], references: [id])
  result        GenerationResult?
  cost          GenerationCost?

  @@index([batchJobId, status])
  @@index([projectId, status])
  @@map("generation_tasks")
}

enum TaskStatus {
  PENDING
  QUEUED
  RUNNING
  PROCESSING
  COMPLETED
  FAILED
  CANCELLED
}

model GenerationResult {
  id            String    @id @default(cuid())
  taskId        String    @unique @map("task_id")
  videoUrl      String    @map("video_url") // local path or presigned URL
  thumbnailUrl  String?   @map("thumbnail_url")
  duration      Float     // seconds
  resolution    String    // "1080x1920"
  fileSize      BigInt    @map("file_size")
  format        String    @default("mp4")
  metadata      Json?     // model-specific metadata, generation params
  createdAt     DateTime  @default(now()) @map("created_at")

  task          GenerationTask @relation(fields: [taskId], references: [id])
  evaluations   AIEvaluation[]

  @@map("generation_results")
}

model GenerationCost {
  id            String    @id @default(cuid())
  taskId        String    @unique @map("task_id")
  baseCost      Float     @map("base_cost")
  resolutionMultiplier Float @default(1.0) @map("resolution_multiplier")
  durationMultiplier   Float @default(1.0) @map("duration_multiplier")
  totalCost     Float     @map("total_cost")
  currency      String    @default("USD")
  billedAt      DateTime  @default(now()) @map("billed_at")

  task          GenerationTask @relation(fields: [taskId], references: [id])

  @@map("generation_costs")
}

// ==================== AI EVALUATION ====================

model AIEvaluation {
  id                String    @id @default(cuid())
  resultId          String    @map("result_id")
  overallScore      Float     @map("overall_score") // 0-10
  temporalCoherence Float     @map("temporal_coherence")
  transitionQuality Float     @map("transition_quality")
  visualFidelity    Float     @map("visual_fidelity")
  promptAdherence   Float     @map("prompt_adherence")
  aestheticAppeal   Float     @map("aesthetic_appeal")
  evaluatorVersion  String    @map("evaluator_version")
  rawScores         Json?     @map("raw_scores")
  createdAt         DateTime  @default(now()) @map("created_at")

  result            GenerationResult @relation(fields: [resultId], references: [id])

  @@index([resultId])
  @@map("ai_evaluations")
}

// ==================== TIMELINE ====================

model Timeline {
  id            String    @id @default(cuid())
  projectId     String    @unique @map("project_id")
  settings      Json      @default("{}") // resolution, fps, bgm settings
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  project       Project       @relation(fields: [projectId], references: [id])
  tracks        TimelineTrack[]

  @@map("timelines")
}

model TimelineTrack {
  id            String    @id @default(cuid())
  timelineId    String    @map("timeline_id")
  type          TrackType
  sortOrder     Int       @default(0) @map("sort_order")
  muted         Boolean   @default(false)
  volume        Float     @default(1.0)
  createdAt     DateTime  @default(now()) @map("created_at")

  timeline      Timeline      @relation(fields: [timelineId], references: [id])
  clips         TimelineClip[]

  @@map("timeline_tracks")
}

enum TrackType {
  VIDEO
  AUDIO
}

model TimelineClip {
  id            String    @id @default(cuid())
  trackId       String    @map("track_id")
  assetId       String    @map("asset_id")
  startTime     Float     @map("start_time") // position on timeline (seconds)
  duration      Float     // clip duration after trim (seconds)
  trimStart     Float     @default(0) @map("trim_start")
  trimEnd       Float     @default(0) @map("trim_end")
  transitionType String?  @map("transition_type") // crossfade, fade_in, fade_out, cut
  transitionDuration Float @default(0.5) @map("transition_duration")
  sortOrder     Int       @default(0) @map("sort_order")

  track         TimelineTrack @relation(fields: [trackId], references: [id])
  asset         Asset         @relation(fields: [assetId], references: [id])

  @@map("timeline_clips")
}

// ==================== EXPORT ====================

model ExportJob {
  id            String    @id @default(cuid())
  projectId     String    @map("project_id")
  timelineId    String?   @map("timeline_id") // null if exporting single result
  status        ExportStatus @default(PENDING)
  settings      Json      @default("{}") // resolution, codec, bitrate
  outputUrl     String?   @map("output_url")
  fileSize      BigInt?   @map("file_size")
  duration      Float?
  progress      Int       @default(0)
  errorMessage  String?   @map("error_message")
  createdAt     DateTime  @default(now()) @map("created_at")
  completedAt   DateTime? @map("completed_at")

  project       Project   @relation(fields: [projectId], references: [id])

  @@index([projectId, status])
  @@map("export_jobs")
}

enum ExportStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}

// ==================== TEMPLATE MARKETPLACE ====================

model TemplateReview {
  id            String    @id @default(cuid())
  templateId    String    @map("template_id")
  userId        String    @map("user_id")
  rating        Int       // 1-5
  comment       String?
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  template      TransitionTemplate @relation(fields: [templateId], references: [id])
  user          User               @relation(fields: [userId], references: [id])

  @@unique([templateId, userId])
  @@map("template_reviews")
}
```

---

## F. API Design

### RESTful API Endpoints

Base URL: `/api/v1`

#### Auth

```
POST   /auth/register              # Create account
POST   /auth/login                 # Login (returns JWT)
POST   /auth/logout                # Invalidate token
POST   /auth/refresh               # Refresh access token
GET    /auth/me                    # Get current user profile
PATCH  /auth/me                    # Update profile
```

#### Projects

```
GET    /projects                   # List projects (paginated, filterable)
POST   /projects                   # Create project
GET    /projects/:id               # Get project detail
PATCH  /projects/:id               # Update project
DELETE /projects/:id               # Soft delete project
POST   /projects/:id/duplicate     # Clone project structure
GET    /projects/:id/stats         # Project statistics (tasks, costs, results)
```

#### Assets

```
GET    /assets                     # List assets (paginated, filterable by type, tags)
POST   /assets/upload              # Upload asset(s) (multipart/form-data)
GET    /assets/:id                 # Get asset detail + metadata
DELETE /assets/:id                 # Delete asset
POST   /assets/batch-delete        # Batch delete assets
POST   /assets/:id/tags            # Update tags
GET    /assets/:id/download        # Download / get presigned URL
```

#### Frame Pairs

```
GET    /projects/:projectId/frame-pairs          # List frame pairs in project
POST   /projects/:projectId/frame-pairs          # Create frame pair
PATCH  /projects/:projectId/frame-pairs/:id      # Update frame pair (descriptions, order)
DELETE /projects/:projectId/frame-pairs/:id      # Remove frame pair
POST   /projects/:projectId/frame-pairs/reorder  # Batch reorder
POST   /projects/:projectId/frame-pairs/batch    # Bulk create from asset list
```

#### Transition Templates

```
GET    /templates                  # List templates (paginated, filterable by category)
GET    /templates/:id              # Get template detail
POST   /templates                  # Create custom template
PATCH  /templates/:id              # Update template (new version)
DELETE /templates/:id              # Delete template
POST   /templates/:id/preview      # Preview template: generates a sample prompt
GET    /templates/marketplace      # List public marketplace templates
POST   /templates/:id/install      # Install marketplace template to my templates
POST   /templates/:id/review       # Submit review/rating
```

#### Project Transitions (linking templates to frame pairs)

```
GET    /projects/:projectId/transitions                 # List selected transitions
POST   /projects/:projectId/transitions                 # Assign template to frame pair(s)
PATCH  /projects/:projectId/transitions/:id             # Update parameter values
DELETE /projects/:projectId/transitions/:id             # Remove assignment
POST   /projects/:projectId/transitions/batch           # Bulk assign templates
```

#### Prompts

```
GET    /prompts                              # List saved prompts (paginated)
POST   /prompts/generate                     # Generate prompt from template + frame pair
POST   /prompts/generate-batch               # Batch generate prompts
GET    /prompts/:id                          # Get prompt detail
PATCH  /prompts/:id                          # Edit prompt text
DELETE /prompts/:id                          # Delete prompt
GET    /prompts/:id/versions                 # Version history
POST   /prompts/:id/version                  # Create new version
```

#### Prompt Collections

```
GET    /prompt-collections                   # List collections
POST   /prompt-collections                   # Create collection
GET    /prompt-collections/:id               # Get collection with items
PATCH  /prompt-collections/:id               # Update collection
DELETE /prompt-collections/:id               # Delete collection
POST   /prompt-collections/:id/items         # Add prompt to collection
DELETE /prompt-collections/:id/items/:itemId # Remove from collection
```

#### Model Configs

```
GET    /models                       # List available models
GET    /models/:id                   # Get model detail
PATCH  /models/:id                   # Update model settings
POST   /models/:id/test              # Test connection / validate API key
GET    /models/capabilities          # Summary of all model capabilities
```

#### API Keys (Workspace-level)

```
GET    /workspace/api-keys           # List configured API keys (masked)
POST   /workspace/api-keys           # Add/update API key
DELETE /workspace/api-keys/:id       # Remove API key
```

#### Generation Tasks

```
POST   /generate/batch               # Create and submit batch job
GET    /generate/batches             # List batch jobs
GET    /generate/batches/:id         # Get batch detail + task list
POST   /generate/batches/:id/pause   # Pause batch
POST   /generate/batches/:id/resume  # Resume batch
POST   /generate/batches/:id/cancel  # Cancel batch
GET    /generate/tasks               # List individual tasks (filterable)
GET    /generate/tasks/:id           # Get task detail
DELETE /generate/tasks/:id           # Delete task result
POST   /generate/tasks/:id/reroll    # Create variant (re-roll)
POST   /generate/tasks/:id/retry     # Retry failed task
GET    /generate/tasks/:id/stream    # SSE stream for task progress
```

#### Results

```
GET    /results                      # List results (paginated, filterable, sortable)
GET    /results/:id                  # Get result detail + evaluation
DELETE /results/:id                  # Delete result
POST   /results/:id/favorite         # Toggle favorite
POST   /results/compare              # Get side-by-side comparison data
GET    /results/:id/download         # Download video / get presigned URL
POST   /results/batch-download       # Batch download (creates ZIP job)
```

#### AI Evaluation

```
GET    /evaluations/:resultId        # Get evaluation for a result
POST   /evaluations/:resultId        # Request (re-)evaluation
POST   /evaluations/batch            # Batch evaluate results
```

#### Timeline

```
GET    /projects/:projectId/timeline          # Get timeline
POST   /projects/:projectId/timeline          # Create/initialize timeline
PUT    /projects/:projectId/timeline          # Full update (save timeline state)
POST   /projects/:projectId/timeline/clips    # Add clips to timeline
PATCH  /projects/:projectId/timeline/clips/:id # Update clip (trim, position)
DELETE /projects/:projectId/timeline/clips/:id # Remove clip from timeline
POST   /projects/:projectId/timeline/reorder  # Batch reorder clips
```

#### Export

```
POST   /export                           # Create export job from timeline or single result
GET    /export/jobs                      # List export jobs
GET    /export/jobs/:id                  # Get export job status
GET    /export/jobs/:id/download         # Download exported file
DELETE /export/jobs/:id                  # Delete export job
GET    /export/presets                   # Get export setting presets
```

#### Cost & Analytics

```
GET    /cost/summary                     # Overall cost summary
GET    /cost/by-model                    # Cost breakdown by model
GET    /cost/by-project                  # Cost breakdown by project
GET    /cost/by-period                   # Cost over time (daily/weekly/monthly)
GET    /cost/estimate                    # Estimate cost for a planned batch
GET    /analytics/generations            # Generation statistics
GET    /analytics/usage                  # Usage metrics
```

#### Workspace & Settings

```
GET    /workspace                        # Get workspace details
PATCH  /workspace                        # Update workspace
GET    /workspace/members                # List members
POST   /workspace/members                # Invite member
PATCH  /workspace/members/:id            # Update member role
DELETE /workspace/members/:id            # Remove member
GET    /workspace/budget                 # Get budget settings
PATCH  /workspace/budget                 # Update budget + alerts
```

### API Conventions

- **Pagination:** `?page=1&limit=20` with `Link` header for cursor pagination on large sets
- **Filtering:** `?status=completed&model=seedance-2.0&sort=-createdAt`
- **Error format:**
  ```json
  {
    "error": {
      "code": "GENERATION_FAILED",
      "message": "AI model returned an error",
      "details": { "modelTaskId": "ext_abc123", "rawError": "..." }
    }
  }
  ```
- **Authentication:** Bearer JWT token in `Authorization` header
- **Rate Limiting:** `X-RateLimit-Remaining` headers; tiered by plan

---

## G. Frontend Component Tree

### Component Hierarchy

```
<App>
├── <AuthProvider>
│   └── <Router>
│
├── <AppLayout>
│   ├── <Sidebar>
│   │   ├── <SidebarLogo />
│   │   ├── <SidebarNav>
│   │   │   ├── <NavItem to="/" icon={Home} label="Dashboard" />
│   │   │   ├── <NavGroup label="Work">
│   │   │   │   ├── <NavItem to="/projects" label="Projects" />
│   │   │   │   ├── <NavItem to="/assets" label="Asset Library" />
│   │   │   │   └── <NavItem to="/gallery" label="Result Gallery" />
│   │   │   ├── <NavGroup label="Create">
│   │   │   │   ├── <NavItem to="/templates" label="Templates" />
│   │   │   │   ├── <NavItem to="/prompts" label="Prompt Factory" />
│   │   │   │   ├── <NavItem to="/models" label="Models" />
│   │   │   │   └── <NavItem to="/generate" label="Generate" />
│   │   │   ├── <NavGroup label="Post">
│   │   │   │   ├── <NavItem to="/timeline/:id" label="Timeline" />
│   │   │   │   └── <NavItem to="/export" label="Export" />
│   │   │   └── <NavItem to="/cost" label="Cost" />
│   │   ├── <SidebarFooter>
│   │   │   ├── <StorageIndicator />
│   │   │   └── <UserMenu />
│   ├── <Header>
│   │   ├── <Breadcrumbs />
│   │   ├── <SearchBar />              # Global search
│   │   ├── <NotificationBell />
│   │   └── <UserAvatar />
│   └── <Main>
│       └── <Outlet />                 # Page content
│
├── <ProjectLayout>                    # Nested layout for project pages
│   ├── <ProjectHeader>
│   │   ├── <ProjectTitle />
│   │   ├── <ProjectStatusBadge />
│   │   └── <ProjectActionBar />
│   ├── <ProjectTabs>
│   │   ├── <Tab label="Frames" to="frames" />
│   │   ├── <Tab label="Transitions" to="transitions" />
│   │   ├── <Tab label="Generate" to="generate" />
│   │   ├── <Tab label="Results" to="results" />
│   │   └── <Tab label="Timeline" to="timeline" />
│   └── <Outlet />                     # Tab content
│
└── (Page Components)
```

### Page-Level Component Breakdown

```
DashboardPage
├── <WelcomeBanner />                  # First-time user onboarding
├── <QuickActions />
│   ├── <ActionCard action="new-project" />
│   ├── <ActionCard action="upload-frames" />
│   └── <ActionCard action="browse-templates" />
├── <StatsGrid>
│   ├── <StatCard label="Projects" value={count} />
│   ├── <StatCard label="Generations" value={count} />
│   ├── <StatCard label="Cost This Month" value={cost} />
│   └── <StatCard label="Storage Used" value={size} />
├── <RecentProjectsList />
└── <ActivityFeed />

ProjectListPage
├── <PageHeader>
│   ├── <PageTitle />
│   └── <Button>New Project</Button>
├── <FilterBar />
│   ├── <SearchInput />
│   ├── <StatusFilter />
│   └── <SortDropdown />
├── <ProjectGrid>                      # or <ProjectTable>
│   └── <ProjectCard>*
│       ├── <Thumbnail />
│       ├── <ProjectInfo />
│       ├── <ProgressIndicator />
│       └── <CardActions />
└── <Pagination />

ProjectDetailPage
├── <ProjectHeader />                  # Title, description, status management
├── <ProjectTabs />                    # Tab navigation
└── (One of below tab pages):

FramesManagerPage
├── <FramePairList>
│   └── <FramePairCard>*
│       ├── <FrameUploader label="First Frame" />
│       ├── <FrameUploader label="Last Frame" />
│       ├── <FrameDescription />       # Editable text field
│       └── <CardActions />            # Swap, delete, reorder
├── <AddFramePairButton />
└── <BatchUploadDialog />

TransitionsPickerPage
├── <TemplateCategoryFilter />
├── <TemplateGrid>
│   └── <TemplateCard>*
│       ├── <TemplatePreview />        # GIF/video preview
│       ├── <TemplateInfo />           # Name, category, rating
│       └── <ApplyButton />            # Apply to frame pair(s)
├── <SelectedTransitionsPanel>
│   └── <SelectedTransitionItem>*      # Assigned template + frame pair + params
└── <ParameterConfigurator />           # Slide-over for customizing template params

BatchGeneratePage
├── <BatchConfigurator>
│   ├── <ModelSelector />
│   │   └── <ModelCheckboxItem>*
│   ├── <ResolutionSettings />
│   ├── <ConcurrencySlider />
│   ├── <CostEstimate />               # Live cost preview
│   └── <SubmitButton />
├── <PromptPreviewPanel>
│   └── <PromptCard>*                  # Per frame-pair, per model
└── <BatchHistory />

GenerationCenterPage
├── <BatchJobList>
│   └── <BatchJobCard>*
│       ├── <BatchStatusBadge />
│       ├── <MiniProgressBar />
│       ├── <TaskCountSummary />       # Completed / Total
│       └── <CardActions />
└── <NewBatchButton />

TaskQueuePage
├── <TaskFilterBar />
├── <TaskTable>
│   └── <TaskRow>*
│       ├── <StatusIndicator />
│       ├── <ModelBadge />
│       ├── <FramePairPreview />       # Thumbnails
│       ├── <ProgressBar />
│       ├── <ElapsedTime />
│       └── <TaskActions />            # Cancel, retry, view result
└── <Pagination />

TaskDetailPage
├── <TaskInfoPanel />
│   ├── <StatusTimeline />             # Visual status history
│   ├── <InputFrames />               # First + last frame thumbnails
│   ├── <PromptDisplay />             # Full prompt text
│   └── <ModelSettingsDisplay />
├── <ResultPreview>
│   └── <VideoPlayer />               # With controls
├── <AIEvaluationCard />
│   ├── <ScoreRadar />                 # Radar chart of 5 dimensions
│   └── <DetailedScores />
└── <TaskActions>
    ├── <DownloadButton />
    ├── <ReRollButton />
    ├── <AddToTimelineButton />
    └── <FavoriteButton />

ResultGalleryPage
├── <ResultFilterBar />
│   ├── <ModelFilter />
│   ├── <ScoreRangeFilter />
│   ├── <DateFilter />
│   ├── <ProjectFilter />
│   └── <SortDropdown />
├── <ViewModeToggle />                 # Grid / List / Compare
├── <ResultGrid>
│   └── <ResultCard>*
│       ├── <VideoThumbnail />         # Hover to play
│       ├── <ScoreBadge />
│       ├── <ModelBadge />
│       ├── <ProjectLabel />
│       ├── <FavoriteButton />
│       └── <QuickActions />
├── <ResultDetailDrawer />             # Slide-over for full detail
├── <CompareMode>                      # 2-4 columns side-by-side
│   └── <CompareSlot>*
└── <BatchActionBar />                 # Appears on multi-select

SimpleTimelinePage
├── <TimelineToolbar />
│   ├── <ZoomControls />
│   ├── <SnapToggle />
│   └── <ExportTimelineButton />
├── <TimelineEditor>
│   ├── <TrackList>
│   │   └── <Track>*
│   │       ├── <TrackHeader />        # Label, mute, solo, volume
│   │       └── <ClipStrip>
│   │           └── <ClipBlock>*
│   │               ├── <ClipThumbnail />
│   │               ├── <TrimHandle side="left" />
│   │               ├── <TrimHandle side="right" />
│   │               └── <TransitionOverlay />
│   └── <Playhead />
├── <TimelineRuler />                  # Time markers
├── <TransportControls />              # Play, pause, stop, loop
├── <PreviewCanvas>
│   └── <VideoPreview />              # Realtime FFmpeg preview or sequential playback
├── <ClipPropertiesPanel />            # Selected clip: trim, transition settings
└── <BGMUploader />                    # Background music track

ExportCenterPage
├── <ExportJobList>
│   └── <ExportJobCard>*
└── <ExportSettingsPanel>
    ├── <ResolutionPreset />
    ├── <CodecSelector />
    ├── <BitrateSlider />
    ├── <FormatSelector />
    └── <ExportButton />

PromptFactoryPage
├── <PromptEditor>
│   ├── <TemplateSelector />
│   ├── <FramePairSelector />
│   ├── <ModelSelector />
│   ├── <PromptTextarea />
│   ├── <ParameterPanel />
│   │   └── <ParameterField>*
│   ├── <LivePreview />                # Rendered prompt with substitutions
│   ├── <NegativePromptTextarea />
│   └── <GeneratePromptButton />
├── <PromptHistory />
└── <PromptCollectionBrowser />

PromptLibraryPage
├── <SearchBar />
├── <CollectionSidebar>
│   └── <CollectionItem>*
├── <PromptGrid>
│   └── <PromptCard>*
│       ├── <PromptText />
│       ├── <Tags />
│       ├── <ModelBadges />            # Models this prompt works with
│       └── <Actions />                # Edit, apply to project, delete
└── <Pagination />

ModelRegistryPage
├── <ModelGrid>
│   └── <ModelCard>*
│       ├── <ModelIcon />
│       ├── <ModelName />
│       ├── <CapabilityBadges />       # img2vid, txt2vid
│       ├── <StatusIndicator />        # Connected / Needs Key / Error
│       ├── <PricingInfo />
│       └── <ConfigureButton />
├── <ModelDetailDrawer>
│   ├── <CapabilityTable />
│   ├── <ResolutionOptions />
│   ├── <PricingTable />
│   └── <APIConfigurationForm />
└── <APIKeyManager>
    ├── <APIKeyList>
    │   └── <APIKeyItem>*             # Masked key, last used, status
    └── <AddKeyDialog />

CostAnalyticsPage
├── <DateRangePicker />
├── <CostSummaryCards>
│   ├── <CostCard period="Today" />
│   ├── <CostCard period="This Week" />
│   ├── <CostCard period="This Month" />
│   └── <CostCard label="Projected" />
├── <CostChart />                      # Line/bar chart (recharts)
├── <CostByModelTable />
├── <CostByProjectTable />
└── <BudgetAlertConfig />

TemplateMarketplacePage
├── <MarketplaceHeader>
│   ├── <SearchBar />
│   └── <CategoryPills />
├── <SortDropdown />
├── <TemplateGrid>
│   └── <MarketplaceTemplateCard>*
│       ├── <PreviewGif />
│       ├── <AuthorInfo />
│       ├── <RatingStars />
│       ├── <UsageCount />
│       └── <InstallButton />
└── <TemplateDetailModal>
    ├── <PreviewVideo />
    ├── <ParameterList />
    ├── <PromptExample />
    ├── <ReviewsSection />
    └── <InstallButton />
```

### Shared / Common Components

```
shared/
├── ui/                                # shadcn/ui primitives (re-exported)
│   ├── Button, Input, Select, Dialog, DropdownMenu,
│   │   Tabs, Card, Badge, Progress, Slider, Switch,
│   │   Checkbox, RadioGroup, Textarea, Tooltip, Popover,
│   │   Command (search palette), Sheet (drawer), Toast
│
├── layout/
│   ├── PageHeader                      # Title + actions + breadcrumb
│   ├── PageContainer                   # Max-width + padding wrapper
│   ├── EmptyState                      # Illustration + message + CTA
│   ├── LoadingSkeleton                 # Skeleton variants
│   └── ErrorBoundary                   # Fallback UI
│
├── media/
│   ├── VideoPlayer                     # Custom video player with controls
│   ├── VideoThumbnail                  # Lazy-loaded thumbnail with hover play
│   ├── ImageUploader                   # Drag-and-drop with preview
│   ├── FramePairCompare                # Side-by-side frame display
│   └── ImageCropper                    # Aspect ratio crop tool
│
├── generation/
│   ├── TaskProgressBar                 # Animated progress with status
│   ├── TaskStatusBadge                 # Color-coded status pill
│   ├── BatchProgressSummary            # Mini dashboard for batch status
│   ├── CostEstimate                    # Live cost calculator display
│   └── ModelSelector                   # Multi-select model picker
│
├── timeline/
│   ├── TimelineRuler                   # Time scale with markers
│   ├── Playhead                        # Draggable playhead cursor
│   ├── ClipBlock                       # Draggable/resizable clip on track
│   ├── TrackHeader                     # Track label + controls
│   └── TransportControls               # Play/Pause/Stop/Loop
│
├── prompt/
│   ├── PromptEditor                    # Rich text-ish editor for prompts
│   ├── PromptPreview                   # Rendered prompt with highlighted vars
│   ├── ParameterField                  # Dynamic form field from template param
│   └── PromptTemplateSelector          # Searchable template picker
│
├── evaluation/
│   ├── ScoreBadge                      # Circular score display
│   ├── ScoreRadar                      # Spider/radar chart for 5 dimensions
│   └── ScoreBar                        # Horizontal score bar with label
│
├── comparison/
│   ├── CompareView                     # 2-4 slot comparison layout
│   ├── CompareSlot                     # Single result in comparison
│   └── SyncedVideoPlayer               # Synchronized multi-video playback
│
├── data/
│   ├── DataTable                       # Sortable, filterable table
│   ├── FilterBar                       # Dynamic filter controls
│   ├── Pagination                      # Page navigation
│   └── SortDropdown                    # Sort field + direction
│
└── feedback/
    ├── ConfirmDialog                   # Destructive action confirmation
    ├── NotificationToast               # Success/error/info toasts
    └── GuidedTour                      # Onboarding step-through
```

---

## H. Backend Task Queue Design

### Architecture Decision: Next.js API Routes vs FastAPI

**Recommendation: FastAPI for backend.**

| Factor                    | Next.js API Routes                     | FastAPI                                   |
|---------------------------|----------------------------------------|-------------------------------------------|
| Video processing (FFmpeg) | Poor (blocking Node event loop)        | Excellent (subprocess management, async)  |
| Task queues (BullMQ)      | Good (native Redis integration)        | Good (Celery / arq)                       |
| File uploads              | Adequate                               | Excellent (streaming, multipart)           |
| SSE/WebSocket             | Limited (Edge runtime constraints)     | Excellent (native ASGI)                    |
| AI SDK integration        | Good (JS ecosystem)                    | Good (Python ML ecosystem)                 |
| Type safety               | TypeScript (end-to-end with frontend)  | Pydantic (schema validation)              |
| Deployment                | Serverless-friendly (Vercel)           | Requires server (Docker, K8s)             |
| ML/AI ecosystem            | Limited                                | Excellent (torch, CLIP, transformers)     |
| FFmpeg integration        | Spawn process (fragile)                | Subprocess + fluent-ffmpeg (mature)       |

**Decision: FastAPI as dedicated backend, Next.js as frontend-only (BFF pattern optional).**

For MVP speed, Next.js API Routes can serve as BFF (Backend-for-Frontend), proxying to FastAPI for heavy operations. This keeps the initial setup simple while allowing migration.

**Architecture:**
```
Browser (Next.js SSR + Client)
    │
    ├── API calls (tRPC or REST)
    │
    ├── Next.js Server (BFF)
    │   ├── Auth (NextAuth.js)
    │   ├── Light CRUD (Prisma direct)
    │   └── Proxy heavy ops to FastAPI
    │
    └── FastAPI Server
        ├── Video Generation Pipeline
        ├── FFmpeg Processing
        ├── AI Evaluation
        └── File Management
            │
            ├── PostgreSQL (via Prisma / SQLAlchemy)
            ├── Redis (Queue + Cache)
            └── Object Storage (Local / S3)
```

### Queue Architecture (BullMQ + Redis)

```
┌──────────────────────────────────────────────────────────┐
│                      REDIS                                │
│                                                           │
│  ┌─────────────────────┐   ┌──────────────────────────┐ │
│  │ generation-queue     │   │ BullMQ Job Data           │ │
│  │ (priority queue)     │   │ {                         │ │
│  │                      │   │   taskId,                 │ │
│  │ [job-N] [job-3]      │   │   modelConfigId,          │ │
│  │ [job-2] [job-1] ──→ │   │   frameUrls,              │ │
│  │                      │   │   prompt,                 │ │
│  └─────────────────────┘   │   settings                 │ │
│                             │ }                         │ │
│  ┌─────────────────────┐   └──────────────────────────┘ │
│  │ export-queue         │                                │
│  │                      │                                │
│  │ [export-N] ... [1]   │                                │
│  └─────────────────────┘                                │
│                                                           │
│  ┌─────────────────────┐                                │
│  │ evaluation-queue     │                                │
│  │                      │                                │
│  │ [eval-N] ... [1]     │                                │
│  └─────────────────────┘                                │
│                                                           │
│  ┌─────────────────────┐                                │
│  │ SSE channels         │                                │
│  │ task:{id}:progress   │                                │
│  │ batch:{id}:events    │                                │
│  └─────────────────────┘                                │
└──────────────────────────────────────────────────────────┘
```

### Worker Definitions

```python
# Generation Worker (FastAPI + arq or Celery)
class GenerationWorker:
    """
    Processes generation tasks from the queue.
    Concurrency controlled by BullMQ worker count.
    """

    async def process_generation_task(self, job: Job):
        task_id = job.data['task_id']

        # 1. Load task from DB
        task = await db.generation_task.find_unique(where={'id': task_id})
        model = await db.model_config.find_unique(where={'id': task.model_config_id})

        # 2. Update status
        await self.update_status(task_id, TaskStatus.RUNNING, progress=0)
        await self.publish_progress(task_id, 10)

        # 3. Get model adapter
        adapter = ModelAdapterRegistry.get(model.provider)

        # 4. Submit to AI model
        try:
            external_task_id = await adapter.submit(
                prompt=task.prompt.prompt_text,
                negative_prompt=task.prompt.negative_prompt,
                first_frame_url=task.frame_pair.first_frame.storage_path,
                last_frame_url=task.frame_pair.last_frame.storage_path,
                settings=task.settings,
            )
            await self.update_model_task_id(task_id, external_task_id)
            await self.publish_progress(task_id, 30)

            # 5. Poll for completion (or wait for webhook)
            result = await adapter.poll_until_complete(
                external_task_id,
                on_progress=lambda p: self.publish_progress(task_id, 30 + int(p * 0.6)),
                timeout_seconds=600,
            )
            await self.publish_progress(task_id, 90)

            # 6. Download and store result
            stored_url = await self.download_and_store(
                result.video_url,
                workspace_id=task.project.workspace_id,
            )

            # 7. Create result record
            result_record = await db.generation_result.create(data={
                'task_id': task_id,
                'video_url': stored_url,
                'duration': result.duration,
                'resolution': result.resolution,
                'file_size': result.file_size,
                'format': 'mp4',
                'metadata': result.metadata,
            })

            # 8. Update task
            await self.update_status(task_id, TaskStatus.COMPLETED, progress=100)

            # 9. Enqueue evaluation
            await evaluation_queue.enqueue({
                'result_id': result_record.id,
            })

            # 10. Record cost
            await self.record_cost(task, model)

        except Exception as e:
            await self.handle_failure(task, e)

    async def publish_progress(self, task_id: str, progress: int):
        """Publish progress to Redis pub/sub for SSE"""
        await redis.publish(
            f'task:{task_id}:progress',
            json.dumps({'taskId': task_id, 'progress': progress, 'timestamp': time.time()})
        )

    async def download_and_store(self, url: str, workspace_id: str) -> str:
        """Download video from model's CDN, store in our object storage"""
        # ...

    async def record_cost(self, task, model):
        """Calculate and persist generation cost"""
        # ...


# Export Worker
class ExportWorker:
    """Processes video export jobs using FFmpeg"""

    async def process_export(self, job: Job):
        export_id = job.data['export_id']
        export = await db.export_job.find_unique(where={'id': export_id})

        # Build FFmpeg command from timeline
        timeline = await db.timeline.find_unique(where={'project_id': export.project_id})
        command = self.build_ffmpeg_command(timeline, export.settings)

        # Execute FFmpeg
        process = await asyncio.create_subprocess_exec(
            *command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await process.communicate()

        if process.returncode == 0:
            # Upload output, update export record
        else:
            # Handle failure


# Evaluation Worker
class EvaluationWorker:
    """Runs AI quality evaluation on generated videos"""

    async def process_evaluation(self, job: Job):
        result_id = job.data['result_id']
        # ... run evaluation pipeline (see Section K)
```

### Progress Broadcasting (SSE)

```
Client (EventSource)                     Server
      │                                     │
      │  GET /api/v1/generate/tasks/:id/stream
      │─────────────────────────────────────→
      │                                     │
      │  Subscribe to Redis channel         │
      │  task:{id}:progress                 │
      │                                     │
      │  event: progress                    │
      │  data: {"progress": 30,             │
      │         "status": "running"}        │
      │←─────────────────────────────────────│
      │                                     │
      │  event: progress                    │
      │  data: {"progress": 70}             │
      │←─────────────────────────────────────│
      │                                     │
      │  event: complete                    │
      │  data: {"resultId": "...",          │
      │         "videoUrl": "..."}          │
      │←─────────────────────────────────────│
```

---

## I. Model Adapter Abstraction

### Design Goals

1. **Uniform interface** regardless of API differences
2. **Pluggable** -- add new models without changing core logic
3. **Capability-aware** -- code can query what a model supports
4. **Cost-transparent** -- unified cost model
5. **Polling-agnostic** -- handle polling, webhooks, and sync APIs uniformly

### Adapter Interface (Python Protocol)

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Optional, AsyncIterator, Protocol


# ── Data Types ───────────────────────────────────────────

class ModelCapability(Enum):
    TEXT_TO_VIDEO = "text_to_video"
    IMAGE_TO_VIDEO = "image_to_video"
    FIRST_LAST_FRAME = "first_last_frame"     # Some models accept start+end frame
    IMAGE_TO_IMAGE = "image_to_image"
    VIDEO_EXTENSION = "video_extension"        # Extend existing video

@dataclass
class ModelInfo:
    slug: str
    display_name: str
    provider: str
    capabilities: list[ModelCapability]
    supported_resolutions: list[str]            # ["1080x1920", "1920x1080", ...]
    max_duration: float                          # seconds
    min_duration: float
    max_fps: int
    supported_formats: list[str]                 # ["mp4", "webm"]

@dataclass
class GenerationInput:
    prompt: str
    negative_prompt: Optional[str] = None
    first_frame_url: Optional[str] = None
    last_frame_url: Optional[str] = None
    width: int = 1080
    height: int = 1920
    duration: float = 3.0
    fps: int = 24
    seed: Optional[int] = None
    guidance_scale: float = 7.5
    motion_strength: float = 0.5
    extra_params: dict = field(default_factory=dict)  # model-specific JSON

@dataclass
class GenerationOutput:
    video_url: str               # CDN URL from model provider
    thumbnail_url: Optional[str]
    duration: float
    resolution: str              # "1080x1920"
    file_size: int
    format: str                  # "mp4"
    metadata: dict               # raw API response for debugging

@dataclass
class GenerationProgress:
    status: str                  # "queued" | "processing" | "generating" | "completed" | "failed"
    progress: float              # 0.0 - 1.0
    message: Optional[str]
    estimated_seconds_remaining: Optional[int]

class ModelAdapter(ABC):
    """Abstract base for all AI video model adapters."""

    @property
    @abstractmethod
    def model_info(self) -> ModelInfo:
        """Return static model capabilities and constraints."""
        ...

    @abstractmethod
    async def validate_input(self, input: GenerationInput) -> list[str]:
        """Validate input against model constraints.
        Returns list of validation error messages (empty = valid).
        """
        ...

    @abstractmethod
    async def submit_generation(self, input: GenerationInput) -> str:
        """Submit a generation request to the model API.
        Returns external task ID for tracking.
        """
        ...

    @abstractmethod
    async def poll_status(self, external_task_id: str) -> GenerationProgress:
        """Poll the current status of a generation task.
        Called in a loop until status is terminal.
        """
        ...

    @abstractmethod
    async def get_result(self, external_task_id: str) -> GenerationOutput:
        """Retrieve the completed generation result."""
        ...

    @abstractmethod
    async def cancel_generation(self, external_task_id: str) -> bool:
        """Cancel an in-progress generation."""
        ...

    @abstractmethod
    def calculate_cost(self, input: GenerationInput) -> float:
        """Estimate cost for a generation before submitting."""
        ...

    # ── Optional hooks ──

    async def transform_prompt(self, prompt: str) -> str:
        """Transform a generic prompt into model-optimal format.
        Override for model-specific prompt engineering.
        """
        return prompt

    async def preprocess_input(self, input: GenerationInput) -> GenerationInput:
        """Transform input before submission (e.g., resize images)."""
        return input

    async def postprocess_output(self, output: GenerationOutput) -> GenerationOutput:
        """Transform output after retrieval."""
        return output

    async def on_webhook(self, payload: dict) -> Optional[str]:
        """Handle async webhook callback from model provider.
        Returns external_task_id if recognized, None otherwise.
        """
        return None
```

### Polling Orchestrator

```python
class GenerationOrchestrator:
    """Orchestrates the full lifecycle of a generation request across any adapter."""

    def __init__(self, adapter: ModelAdapter, redis_client, db_session):
        self.adapter = adapter
        self.redis = redis_client
        self.db = db_session

    async def execute(self, task_id: str):
        """
        Full generation lifecycle:
        1. Load task from DB
        2. Validate input
        3. Submit to model
        4. Poll until complete
        5. Download & store result
        6. Update DB
        7. Enqueue evaluation
        """
        task = await self._load_task(task_id)
        input = await self._build_input(task)

        # Validate
        errors = await self.adapter.validate_input(input)
        if errors:
            await self._fail_task(task_id, f"Validation: {errors}")
            return

        # Estimate cost
        estimated_cost = self.adapter.calculate_cost(input)

        # Submit
        try:
            external_id = await self.adapter.submit_generation(input)
            await self._update_external_id(task_id, external_id)
        except Exception as e:
            await self._fail_task(task_id, f"Submission failed: {e}")
            return

        # Poll with exponential backoff
        poll_interval = 2  # seconds
        max_polls = 300    # 10 minutes at 2s interval
        for attempt in range(max_polls):
            progress = await self.adapter.poll_status(external_id)

            await self._publish_progress(task_id, progress)

            if progress.status == "completed":
                break
            elif progress.status == "failed":
                await self._fail_task(task_id, f"Model reported failure: {progress.message}")
                return

            await asyncio.sleep(poll_interval)
            poll_interval = min(poll_interval * 1.5, 15)  # cap at 15s

        # Retrieve result
        try:
            output = await self.adapter.get_result(external_id)
            processed = await self.adapter.postprocess_output(output)
        except Exception as e:
            await self._fail_task(task_id, f"Result retrieval failed: {e}")
            return

        # Store
        stored_url = await self._store_video(processed, task.project.workspace_id)

        # Persist
        result = await self._create_result_record(task_id, processed, stored_url)
        await self._complete_task(task_id, result.id, processed)

        # Enqueue evaluation
        await self._enqueue_evaluation(result.id)
```

### Adapter Registry

```python
class ModelAdapterRegistry:
    """Registry for all model adapters. Add new models here."""

    _adapters: dict[str, ModelAdapter] = {}

    @classmethod
    def register(cls, provider: str, adapter: ModelAdapter):
        cls._adapters[provider] = adapter

    @classmethod
    def get(cls, provider: str) -> ModelAdapter:
        if provider not in cls._adapters:
            raise ValueError(f"No adapter registered for provider: {provider}")
        return cls._adapters[provider]

    @classmethod
    def list_providers(cls) -> list[str]:
        return list(cls._adapters.keys())

    @classmethod
    def list_capable(cls, capability: ModelCapability) -> list[ModelAdapter]:
        return [
            a for a in cls._adapters.values()
            if capability in a.model_info.capabilities
        ]
```

### Example Adapter: Mock Provider (MVP)

```python
class MockAdapter(ModelAdapter):
    """Mock adapter that returns pre-built result videos. Used for MVP development."""

    @property
    def model_info(self) -> ModelInfo:
        return ModelInfo(
            slug="mock",
            display_name="Mock Provider",
            provider="mock",
            capabilities=[ModelCapability.TEXT_TO_VIDEO, ModelCapability.IMAGE_TO_VIDEO],
            supported_resolutions=["1080x1920", "1920x1080", "1080x1080"],
            max_duration=10.0,
            min_duration=1.0,
            max_fps=30,
            supported_formats=["mp4"],
        )

    async def validate_input(self, input: GenerationInput) -> list[str]:
        errors = []
        if input.duration > self.model_info.max_duration:
            errors.append(f"Duration {input.duration}s exceeds max {self.model_info.max_duration}s")
        return errors

    async def submit_generation(self, input: GenerationInput) -> str:
        task_id = f"mock_{uuid.uuid4().hex[:12]}"
        # Simulate async processing
        asyncio.create_task(self._simulate_generation(task_id, input.duration))
        return task_id

    async def _simulate_generation(self, task_id: str, duration: float):
        """Simulate a generation that takes `duration` seconds."""
        await asyncio.sleep(duration)  # Simulate processing time
        self._results[task_id] = GenerationOutput(
            video_url="https://placehold.co/1080x1920/mp4",  # Placeholder
            thumbnail_url="https://placehold.co/480x854/jpg",
            duration=duration,
            resolution="1080x1920",
            file_size=1024 * 1024 * 2,
            format="mp4",
            metadata={"mock": True, "generated_at": datetime.utcnow().isoformat()},
        )

    async def poll_status(self, external_task_id: str) -> GenerationProgress:
        if external_task_id in self._results:
            return GenerationProgress(status="completed", progress=1.0, message=None, estimated_seconds_remaining=0)
        progress = min(0.9, (datetime.utcnow() - self._start_times.get(external_task_id, datetime.utcnow())).total_seconds() / 5)
        return GenerationProgress(status="processing", progress=progress, message="Generating...", estimated_seconds_remaining=int(5 * (1 - progress)))

    async def get_result(self, external_task_id: str) -> GenerationOutput:
        if external_task_id not in self._results:
            raise ValueError(f"Task {external_task_id} not complete")
        return self._results.pop(external_task_id)

    async def cancel_generation(self, external_task_id: str) -> bool:
        return True

    def calculate_cost(self, input: GenerationInput) -> float:
        return 0.0  # Mock is free
```

### Example Adapter: Seedance 2.0 (Phase 2)

```python
class SeedanceAdapter(ModelAdapter):
    """Adapter for Seedance 2.0 (ByteDance)."""

    def __init__(self, api_key: str, base_url: str = "https://api.seedance.com/v2"):
        self.api_key = api_key
        self.base_url = base_url
        self.client = httpx.AsyncClient(
            base_url=base_url,
            headers={"Authorization": f"Bearer {api_key}"},
            timeout=30.0,
        )

    @property
    def model_info(self) -> ModelInfo:
        return ModelInfo(
            slug="seedance-2.0",
            display_name="Seedance 2.0",
            provider="seedance",
            capabilities=[
                ModelCapability.TEXT_TO_VIDEO,
                ModelCapability.IMAGE_TO_VIDEO,
                ModelCapability.FIRST_LAST_FRAME,
            ],
            supported_resolutions=["1080x1920", "1920x1080", "720x1280"],
            max_duration=5.0,
            min_duration=2.0,
            max_fps=24,
            supported_formats=["mp4"],
        )

    async def submit_generation(self, input: GenerationInput) -> str:
        payload = {
            "model": "seedance-2.0",
            "prompt": await self.transform_prompt(input.prompt),
            "negative_prompt": input.negative_prompt or "",
            "duration": input.duration,
            "width": input.width,
            "height": input.height,
            "fps": input.fps,
            "seed": input.seed,
        }

        # Seedance supports first+last frame input
        if input.first_frame_url:
            payload["first_frame_image"] = input.first_frame_url
        if input.last_frame_url:
            payload["last_frame_image"] = input.last_frame_url

        response = await self.client.post("/generations", json=payload)
        response.raise_for_status()
        data = response.json()
        return data["task_id"]

    async def poll_status(self, external_task_id: str) -> GenerationProgress:
        response = await self.client.get(f"/generations/{external_task_id}")
        response.raise_for_status()
        data = response.json()

        status_map = {
            "pending": "queued",
            "processing": "processing",
            "succeeded": "completed",
            "failed": "failed",
        }
        return GenerationProgress(
            status=status_map.get(data["status"], "processing"),
            progress=data.get("progress", 0) / 100.0,
            message=data.get("message"),
            estimated_seconds_remaining=data.get("eta"),
        )

    async def get_result(self, external_task_id: str) -> GenerationOutput:
        response = await self.client.get(f"/generations/{external_task_id}/result")
        response.raise_for_status()
        data = response.json()

        return GenerationOutput(
            video_url=data["video_url"],
            thumbnail_url=data.get("thumbnail_url"),
            duration=data["duration"],
            resolution=f"{data['width']}x{data['height']}",
            file_size=data["file_size"],
            format="mp4",
            metadata=data,
        )

    async def cancel_generation(self, external_task_id: str) -> bool:
        response = await self.client.post(f"/generations/{external_task_id}/cancel")
        return response.status_code == 200

    def calculate_cost(self, input: GenerationInput) -> float:
        # Seedance pricing: ~$0.02/second of generated video
        base_rate = 0.02
        resolution_factor = 1.5 if input.width >= 1920 else 1.0
        return base_rate * input.duration * resolution_factor

    async def transform_prompt(self, prompt: str) -> str:
        """Seedance responds well to cinematic language."""
        return f"Cinematic, high quality, smooth motion, 4K: {prompt}"
```

### Model Capability Matrix

```
┌─────────────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│ Capability      │ Seedance │ Kling    │ Jimeng   │ Runway   │ Pika     │
├─────────────────┼──────────┼──────────┼──────────┼──────────┼──────────┤
│ TEXT_TO_VIDEO   │    ✓     │    ✓     │    ✓     │    ✓     │    ✓     │
│ IMAGE_TO_VIDEO  │    ✓     │    ✓     │    ✓     │    ✓     │    ✓     │
│ FIRST_LAST_FRAME│    ✓     │    ✓     │    —      │    —      │    —      │
│ IMAGE_TO_IMAGE  │    —      │    —      │    ✓     │    ✓     │    ✓     │
│ VIDEO_EXTENSION │    —      │    —      │    —      │    ✓     │    ✓     │
├─────────────────┼──────────┼──────────┼──────────┼──────────┼──────────┤
│ Max Duration(s) │    5      │   10      │    8     │   16      │   10     │
│ Max FPS         │   24      │   30      │   25      │   60      │   30     │
│ Polling         │  Poll    │  Poll     │  Poll    │  Poll     │  Poll    │
│ Webhook Support │    ✓     │    —      │    —      │    ✓     │    —      │
│ Approx Cost ($/s)│  0.02   │  0.015   │  0.01    │  0.035   │  0.02    │
└─────────────────┴──────────┴──────────┴──────────┴──────────┴──────────┘
```

---

## J. Prompt Template System Design

### Template Parser & Compiler

```python
from typing import Any
import re


class PromptTemplate:
    """
    Parameterized prompt template with variable substitution,
    model-specific rendering, and versioning.
    """

    VARIABLE_PATTERN = re.compile(r'\{(.+?)\}')

    def __init__(
        self,
        template_string: str,
        parameters: list[dict],
        version: int = 1,
    ):
        self.template_string = template_string
        self.parameters = self._parse_parameters(parameters)
        self.version = version

    def _parse_parameters(self, raw_params: list[dict]) -> dict[str, 'TemplateParameter']:
        params = {}
        for p in raw_params:
            params[p['name']] = TemplateParameter(
                name=p['name'],
                type=p.get('type', 'text'),
                label=p.get('label', p['name']),
                description=p.get('description', ''),
                default=p.get('default', ''),
                options=p.get('options'),     # for select/multi-select
                required=p.get('required', True),
                validator=p.get('validator'),  # regex pattern
            )
        return params

    def validate(self, values: dict[str, Any]) -> list[str]:
        """Validate provided values against parameter definitions. Returns errors."""
        errors = []
        for name, param in self.parameters.items():
            if param.required and name not in values:
                errors.append(f"Missing required parameter: {name}")
                continue
            if name in values:
                err = param.validate(values[name])
                if err:
                    errors.append(f"{name}: {err}")
        return errors

    def render(self, values: dict[str, Any], model_prompt_style: str = "default") -> str:
        """
        Render the template by substituting variables.

        Args:
            values: dict of parameter_name -> value
            model_prompt_style: hint for model-specific formatting
                - "default": plain substitution
                - "seedance": cinematic prefixes
                - "kling": Chinese-optimized keywords
                - "runway": descriptive, scene-based
        """
        # Fill defaults
        filled_values = {}
        for name, param in self.parameters.items():
            filled_values[name] = values.get(name, param.default)

        # Validate
        errors = self.validate(values)
        if errors:
            raise ValueError(f"Template validation failed: {errors}")

        # Simple substitution (Phase 1)
        result = self.template_string
        for name, value in filled_values.items():
            result = result.replace(f"{{{name}}}", str(value))

        # Model-specific post-processing
        result = self._apply_model_style(result, model_prompt_style)

        return result

    def _apply_model_style(self, prompt: str, style: str) -> str:
        """Apply model-specific prompt formatting."""
        styles = {
            "seedance": lambda p: f"Cinematic, high quality, 4K, smooth motion: {p}",
            "kling": lambda p: f"超清画质, 流畅运镜, 电影感: {p}",
            "runway": lambda p: f"A cinematic video showing {p}, smooth camera movement, professional lighting",
            "default": lambda p: p,
        }
        return styles.get(style, styles["default"])(prompt)

    def extract_variables(self) -> list[str]:
        """Extract all variable names from the template string."""
        return self.VARIABLE_PATTERN.findall(self.template_string)


class TemplateParameter:
    """Represents a single parameter in a prompt template."""

    VALID_TYPES = {'text', 'select', 'multi_select', 'number', 'boolean', 'color', 'style'}

    def __init__(
        self,
        name: str,
        type: str = 'text',
        label: str = '',
        description: str = '',
        default: Any = '',
        options: list[dict] | None = None,
        required: bool = True,
        validator: str | None = None,
    ):
        self.name = name
        self.type = type
        self.label = label or name
        self.description = description
        self.default = default
        self.options = options or []
        self.required = required
        self._validator_pattern = re.compile(validator) if validator else None

    def validate(self, value: Any) -> str | None:
        """Return error message or None if valid."""
        if self._validator_pattern and not self._validator_pattern.match(str(value)):
            return f"Value does not match pattern: {self._validator_pattern.pattern}"

        if self.type == 'number':
            try:
                float(value)
            except (ValueError, TypeError):
                return "Must be a number"

        if self.type in ('select', 'multi_select') and self.options:
            valid_options = {o['value'] for o in self.options}
            if self.type == 'select' and value not in valid_options:
                return f"Must be one of: {valid_options}"

        return None
```

### Example Templates

```yaml
# Morphing Transition Template
name: "Smooth Morphing"
category: morphing
prompt_template: >
  A seamless {transition_style} morphing transition.
  The first frame shows {first_frame_desc},
  which smoothly morphs and transforms into the last frame showing {last_frame_desc}.
  {quality_keywords}, {motion_description}, {lighting_style}.

parameters:
  - name: transition_style
    type: select
    label: "Transition Style"
    options:
      - { value: "fluid", label: "Fluid" }
      - { value: "geometric", label: "Geometric" }
      - { value: "organic", label: "Organic" }
      - { value: "surreal", label: "Surreal" }
    default: "fluid"

  - name: first_frame_desc
    type: text
    label: "First Frame Description"
    required: true

  - name: last_frame_desc
    type: text
    label: "Last Frame Description"
    required: true

  - name: quality_keywords
    type: multi_select
    label: "Quality Keywords"
    options:
      - { value: "8K, ultra detailed", label: "Ultra (8K)" }
      - { value: "4K, highly detailed", label: "High (4K)" }
      - { value: "HD, detailed", label: "Standard (HD)" }
    default: "4K, highly detailed"

  - name: motion_description
    type: select
    label: "Motion Style"
    options:
      - { value: "smooth flowing motion", label: "Smooth Flow" }
      - { value: "dynamic energetic motion", label: "Dynamic" }
      - { value: "slow elegant motion", label: "Slow & Elegant" }
      - { value: "rapid kinetic motion", label: "Rapid" }
    default: "smooth flowing motion"

  - name: lighting_style
    type: select
    label: "Lighting"
    options:
      - { value: "cinematic lighting with soft shadows", label: "Cinematic" }
      - { value: "bright studio lighting", label: "Studio" }
      - { value: "dramatic contrast lighting", label: "Dramatic" }
      - { value: "natural ambient lighting", label: "Natural" }
    default: "cinematic lighting with soft shadows"
```

### Prompt Generation Flow

```
User Action: "Generate Prompt for Frame Pair #3"

1. LOAD CONTEXT
   ├── Load TransitionTemplate by ID
   ├── Load ProjectFramePair (first/last frame + descriptions)
   └── Load user style preferences from settings

2. EXTRACT FRAME DESCRIPTIONS
   ├── If user provided descriptions → use directly
   ├── If not → call lightweight vision model (optional, Phase 2)
   │   └── "Describe this image in 1-2 sentences focusing on subject,
   │        composition, colors, and mood"
   └── Store descriptions for reuse

3. BUILD PARAMETER VALUES
   ├── Map frame descriptions to {first_frame_desc}, {last_frame_desc}
   ├── Apply template defaults for unset parameters
   └── Apply user preferences overlay (quality level, style presets)

4. RENDER PROMPT
   ├── Parse template → extract variables
   ├── Substitute all variables with values
   └── Apply model-specific style transform

5. GENERATE VARIANTS (if requested)
   ├── Vary parameter combos: different {transition_style} + {lighting_style}
   ├── Vary quality keywords
   └── Return top-N prompt variants

6. PERSIST
   ├── Save PromptRecord with version
   ├── Link to project, frame pair, template, model
   └── Return to UI for user review
```

---

## K. AI Evaluator Design

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    AI EVALUATION PIPELINE                    │
│                                                              │
│  Generated Video                                             │
│       │                                                      │
│       ▼                                                      │
│  ┌─────────────┐                                            │
│  │ Frame        │  FFmpeg: extract keyframes                 │
│  │ Extractor    │  at 0.5s intervals + scene change points   │
│  └──────┬──────┘                                            │
│         │                                                    │
│         ├──────────────────┬──────────────────┐              │
│         ▼                  ▼                  ▼              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Temporal     │  │ Visual       │  │ Prompt       │      │
│  │ Analyzer     │  │ Quality      │  │ Adherence    │      │
│  │              │  │ Analyzer     │  │ Analyzer     │      │
│  │ Optical flow │  │ Sharpness    │  │ CLIP model   │      │
│  │ Frame diff   │  │ Color hist   │  │ Frame+text   │      │
│  │ Scene detect │  │ Artifacts    │  │ embeddings   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│         ▼                  ▼                  ▼              │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Score Aggregator                        │    │
│  │                                                     │    │
│  │  Overall = 0.25×Temporal + 0.30×Transition          │    │
│  │          + 0.20×Visual + 0.15×Prompt + 0.10×Aesthetic│    │
│  └──────────────────────┬──────────────────────────────┘    │
│                         │                                    │
│                         ▼                                    │
│                  AIEvaluation Record                         │
└─────────────────────────────────────────────────────────────┘
```

### Evaluator Implementation

```python
import cv2
import numpy as np
from dataclasses import dataclass


@dataclass
class EvaluationScores:
    temporal_coherence: float    # 0-10
    transition_quality: float     # 0-10
    visual_fidelity: float        # 0-10
    prompt_adherence: float       # 0-10
    aesthetic_appeal: float       # 0-10
    overall_score: float          # 0-10 (weighted)

    def to_dict(self) -> dict:
        return {
            'temporalCoherence': self.temporal_coherence,
            'transitionQuality': self.transition_quality,
            'visualFidelity': self.visual_fidelity,
            'promptAdherence': self.prompt_adherence,
            'aestheticAppeal': self.aesthetic_appeal,
            'overallScore': self.overall_score,
        }


class AIEvaluator:
    """Evaluates AI-generated transition videos across multiple quality dimensions."""

    WEIGHTS = {
        'temporal_coherence': 0.25,
        'transition_quality': 0.30,
        'visual_fidelity': 0.20,
        'prompt_adherence': 0.15,
        'aesthetic_appeal': 0.10,
    }

    def __init__(self, clip_model=None):
        self.clip_model = clip_model  # Lazy-loaded CLIP model

    async def evaluate(
        self,
        video_path: str,
        prompt: str,
        frame_pair: tuple[str, str],  # (first_frame_url, last_frame_url)
    ) -> EvaluationScores:
        """
        Run full evaluation pipeline on a generated transition video.
        """
        # Extract keyframes
        frames = await self._extract_keyframes(video_path, interval=0.5)

        # Run analyses in parallel
        temporal_score = await self._analyze_temporal(frames)
        visual_score = await self._analyze_visual(frames)
        prompt_score = await self._analyze_prompt_adherence(frames, prompt)
        aesthetic_score = await self._analyze_aesthetic(frames)

        # Transition quality: check if video has a clear A→B transition
        transition_score = await self._analyze_transition(frames, frame_pair)

        # Aggregate
        overall = (
            self.WEIGHTS['temporal_coherence'] * temporal_score +
            self.WEIGHTS['transition_quality'] * transition_score +
            self.WEIGHTS['visual_fidelity'] * visual_score +
            self.WEIGHTS['prompt_adherence'] * prompt_score +
            self.WEIGHTS['aesthetic_appeal'] * aesthetic_score
        )

        return EvaluationScores(
            temporal_coherence=round(temporal_score, 2),
            transition_quality=round(transition_score, 2),
            visual_fidelity=round(visual_score, 2),
            prompt_adherence=round(prompt_score, 2),
            aesthetic_appeal=round(aesthetic_score, 2),
            overall_score=round(overall, 2),
        )

    async def _analyze_temporal(self, frames: list[np.ndarray]) -> float:
        """
        Measure temporal coherence using optical flow consistency.
        High variance in flow between consecutive frames = flickering, bad.
        """
        if len(frames) < 2:
            return 5.0

        flow_magnitudes = []
        prev_gray = cv2.cvtColor(frames[0], cv2.COLOR_BGR2GRAY)

        for frame in frames[1:]:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            flow = cv2.calcOpticalFlowFarneback(
                prev_gray, gray, None, 0.5, 3, 15, 3, 5, 1.2, 0
            )
            magnitude = np.sqrt(flow[..., 0]**2 + flow[..., 1]**2)
            flow_magnitudes.append(np.mean(magnitude))
            prev_gray = gray

        # Score: lower variance = smoother = higher score
        variance = np.var(flow_magnitudes) if flow_magnitudes else 999
        # Normalize to 0-10 scale (inverse relationship)
        score = max(0, 10 - variance * 2)
        return min(10, score)

    async def _analyze_visual(self, frames: list[np.ndarray]) -> float:
        """
        Measure visual fidelity: sharpness, color consistency, artifacts.
        """
        # Sharpness: Laplacian variance
        sharpness_scores = []
        for frame in frames:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
            sharpness_scores.append(laplacian_var)

        avg_sharpness = np.mean(sharpness_scores)
        # Normalize: 500+ is sharp, <100 is blurry
        sharpness_score = min(10, avg_sharpness / 50)

        # Color consistency: histogram correlation between frames
        color_scores = []
        for i in range(len(frames) - 1):
            hist1 = self._color_histogram(frames[i])
            hist2 = self._color_histogram(frames[i + 1])
            correlation = cv2.compareHist(hist1, hist2, cv2.HISTCMP_CORREL)
            color_scores.append(correlation)

        color_score = np.mean(color_scores) * 10 if color_scores else 5

        return (sharpness_score * 0.5 + color_score * 0.5)

    async def _analyze_prompt_adherence(
        self, frames: list[np.ndarray], prompt: str
    ) -> float:
        """
        Measure how well the video matches the prompt using CLIP.
        Computes cosine similarity between prompt embedding and frame embeddings.
        """
        if not self.clip_model:
            # Mock: return reasonable score
            return 7.0 + np.random.normal(0, 1.0)

        # Real CLIP evaluation (Phase 2)
        from transformers import CLIPProcessor, CLIPModel
        import torch

        # Get text embedding
        text_inputs = self.clip_model.tokenize([prompt])
        with torch.no_grad():
            text_features = self.clip_model.encode_text(text_inputs)
            text_features /= text_features.norm(dim=-1, keepdim=True)

        # Get image embeddings for each keyframe
        similarities = []
        for frame in frames:
            image_input = self.clip_model.preprocess(frame).unsqueeze(0)
            with torch.no_grad():
                image_features = self.clip_model.encode_image(image_input)
                image_features /= image_features.norm(dim=-1, keepdim=True)
            similarity = (text_features @ image_features.T).item()
            similarities.append(similarity)

        avg_similarity = np.mean(similarities)
        # Normalize: CLIP cosine sim 0.2-0.35 is typical
        score = (avg_similarity - 0.15) / 0.02  # Map to 0-10 range
        return max(0, min(10, score))

    async def _analyze_aesthetic(self, frames: list[np.ndarray]) -> float:
        """Aesthetic quality score."""
        # MVP: rule-based heuristics
        # Phase 2: LAION aesthetic predictor model
        return 6.0 + np.random.normal(0, 1.5)

    async def _analyze_transition(
        self, frames: list[np.ndarray], frame_pair: tuple[str, str]
    ) -> float:
        """
        Evaluate whether a clear transition exists between first and last frame.
        Checks: Is there exactly one major scene change?
        Are first/last frames visually similar to input frames?
        """
        # Detect scene changes
        scene_changes = await self._detect_scene_changes(frames)

        # Ideal: exactly 1 major scene change (the transition itself)
        major_changes = [c for c in scene_changes if c['magnitude'] > 0.3]
        if len(major_changes) == 1:
            base_score = 8.0
        elif len(major_changes) == 0:
            base_score = 3.0  # No transition detected
        else:
            base_score = max(3.0, 8.0 - len(major_changes) * 1.5)

        # Check if change occurs in middle 60% of video (not at edges)
        if major_changes:
            change_position = major_changes[0]['frame_index'] / len(frames)
            if 0.2 <= change_position <= 0.8:
                base_score += 1.0
            else:
                base_score -= 0.5

        return max(0, min(10, base_score))

    async def _extract_keyframes(
        self, video_path: str, interval: float = 0.5
    ) -> list[np.ndarray]:
        """Extract frames at regular intervals using FFmpeg."""
        frames = []
        cap = cv2.VideoCapture(video_path)
        fps = cap.get(cv2.CAP_PROP_FPS)
        frame_interval = int(fps * interval)

        frame_idx = 0
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            if frame_idx % frame_interval == 0:
                frames.append(frame)
            frame_idx += 1

        cap.release()
        return frames

    async def _detect_scene_changes(
        self, frames: list[np.ndarray]
    ) -> list[dict]:
        """Detect scene change points between consecutive frames."""
        changes = []
        for i in range(len(frames) - 1):
            gray1 = cv2.cvtColor(frames[i], cv2.COLOR_BGR2GRAY)
            gray2 = cv2.cvtColor(frames[i + 1], cv2.COLOR_BGR2GRAY)
            diff = cv2.absdiff(gray1, gray2)
            magnitude = np.mean(diff) / 255.0
            changes.append({
                'frame_index': i,
                'magnitude': magnitude,
            })
        return changes

    def _color_histogram(self, frame: np.ndarray):
        """Compute normalized color histogram."""
        hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1], None, [50, 60], [0, 180, 0, 256])
        cv2.normalize(hist, hist)
        return hist
```

### MVP Evaluation Strategy

For MVP, use a simplified evaluator that returns plausible mock scores based on the model used (some models are known to produce better quality than others):

```python
class MockEvaluator(AIEvaluator):
    """Simplified evaluator for MVP. Returns plausible scores based on model reputation."""

    MODEL_BASELINES = {
        'mock': {'base': 7.5, 'variance': 1.0},
        'seedance': {'base': 8.2, 'variance': 0.8},
        'kling': {'base': 8.0, 'variance': 0.7},
        'jimeng': {'base': 7.3, 'variance': 1.2},
        'runway': {'base': 8.5, 'variance': 0.6},
        'pika': {'base': 7.8, 'variance': 0.9},
    }

    async def evaluate(self, video_path, prompt, frame_pair, model_slug='mock'):
        baseline = self.MODEL_BASELINES.get(model_slug, self.MODEL_BASELINES['mock'])

        def perturb(base, var):
            return max(0, min(10, base + np.random.normal(0, var)))

        temporal = perturb(baseline['base'], baseline['variance'])
        transition = perturb(baseline['base'], baseline['variance'] * 0.8)
        visual = perturb(baseline['base'], baseline['variance'] * 1.1)
        prompt_ad = perturb(baseline['base'], baseline['variance'])
        aesthetic = perturb(baseline['base'] - 0.5, baseline['variance'] * 1.5)

        overall = (
            0.25 * temporal + 0.30 * transition +
            0.20 * visual + 0.15 * prompt_ad + 0.10 * aesthetic
        )

        return EvaluationScores(
            temporal_coherence=round(temporal, 2),
            transition_quality=round(transition, 2),
            visual_fidelity=round(visual, 2),
            prompt_adherence=round(prompt_ad, 2),
            aesthetic_appeal=round(aesthetic, 2),
            overall_score=round(overall, 2),
        )
```

---

## L. MVP Development Scope

### MVP Goal

Validate the core hypothesis: **"AI video creators will use a dedicated workbench to batch-generate and compare first/last frame transitions across multiple models, saving significant time vs. using individual model UIs."**

### Timeline: 2-3 Weeks (1 Developer + 1 Designer)

### Technology Choices for MVP

| Layer        | Choice                              | Rationale                                        |
|--------------|--------------------------------------|--------------------------------------------------|
| Frontend     | Next.js 14 (App Router) + TypeScript | Same as full product, no compromise needed       |
| Styling      | Tailwind CSS + shadcn/ui             | Rapid UI development                             |
| State        | Zustand + React Query                | Lightweight, no boilerplate                      |
| Backend      | Next.js API Routes (all-in-one)      | Single deployment, faster MVP iteration          |
| Database     | PostgreSQL + Prisma                  | Type-safe, migration-friendly                    |
| Queue        | BullMQ + Redis                       | Mature, well-documented                          |
| Storage      | Local filesystem                     | Avoid cloud setup overhead                       |
| Video        | FFmpeg (CLI)                         | Universal, well-understood                       |
| AI Provider  | Mock Provider (built-in)             | Zero external dependencies, full control         |
| Auth         | NextAuth.js                          | Quick setup with multiple providers              |

**Why Next.js API Routes for MVP (not FastAPI):**
- Single codebase, single deployment
- Prisma works natively with TypeScript
- Vercel deployment in minutes
- FastAPI migration path: extract heavy routes to FastAPI in Phase 2

### MVP Feature Matrix (15 Core Features, Scoped)

| # | Feature              | MVP Scope                                                    | Post-MVP                          |
|---|----------------------|--------------------------------------------------------------|-----------------------------------|
| 1 | Project Center       | CRUD projects, status tracking, basic metadata               | Team sharing, advanced filtering  |
| 2 | Asset Library        | Upload images, grid view, basic search                       | Collections, batch ops, video preview |
| 3 | First/Last Frame Upload | Pair-based upload, auto-thumbnail, drag-and-drop           | Batch CSV upload, auto-description |
| 4 | Transition Templates | 8 built-in templates, browse by category, apply to frame pair | Custom templates, marketplace     |
| 5 | Prompt Factory       | Template rendering, variable substitution, edit & save       | AI auto-generate, model-specific formatting, batch generate |
| 6 | Multi-Model Config   | Mock provider only, basic settings UI                        | Real APIs, API key vault, rate limiting |
| 7 | Batch Generation     | Single project batch, progress tracking, basic retry         | Multi-model batch, pause/resume, notifications |
| 8 | Result Wall/Gallery  | Grid view with inline playback, basic sort/filter            | Compare mode, advanced filtering   |
| 9 | AI Quality Eval      | Mock scores with visual display (radar chart)                | Real CLIP evaluation, temporal analysis |
|10 | Re-roll / Variants   | One-click re-roll with same config                           | Prompt perturbation, style shift   |
|11 | Simple Timeline      | Single video track, drag-and-drop reorder, trim              | Audio track, transitions between clips, keyframes |
|12 | Video Export         | Export timeline to MP4 (FFmpeg concat), download             | Advanced codec options, watermark, presets |
|13 | Prompt Favorites     | Save prompts to default collection, view saved list          | Collections, search, sharing       |
|14 | Template Marketplace | (Deferred)                                                   | Full marketplace in Phase 3        |
|15 | Cost Tracking        | Per-generation cost logging, simple dashboard                | Budgets, alerts, multi-currency    |

### MVP User Journey (The "Golden Path")

```
1. Create account / Login
2. Create project "My First Transition"
3. Upload first frame (PNG/JPG) + last frame (PNG/JPG)
4. Browse 8 built-in templates, select "Smooth Morphing"
5. Auto-generate prompt → review/edit → approve
6. Select "Mock Provider" model, resolution 1080x1920, duration 3s
7. Click "Generate" → see progress bar → result appears
8. View result in gallery, see AI quality score (8.2/10)
9. Click "Re-roll" → second variant generated
10. Compare both variants → pick best
11. Add to timeline → Export → Download MP4
```

### What NOT in MVP (Explicitly Deferred)

- Real AI model integrations (all mock)
- Template marketplace
- User-created custom templates
- Multi-model batch comparison
- CLIP-based real evaluation
- Team/workspace collaboration
- Advanced timeline (audio track, effects, keyframes)
- Budget alerts and cost forecasting
- Webhook callbacks for async generation
- Mobile responsive (tablet minimum)
- Internationalization (i18n)
- Analytics dashboard beyond cost

### MVP Success Metrics

- **Activation:** User completes first generation within 10 minutes of signup
- **Engagement:** Average 3+ generations per project
- **Retention:** 40% of users return within 7 days
- **Satisfaction:** Post-MVP user interviews, NPS target > 30

---

## M. Version Roadmap

### Phase 1: MVP (Weeks 1-3)
**Theme: Core Workbench with Mock AI**

```
Week 1: Foundation
├── Project scaffolding (Next.js + Prisma + Tailwind + shadcn/ui)
├── Database schema + migrations
├── Auth system (NextAuth.js)
├── Basic layout (sidebar + header + main)
└── Asset upload (local filesystem, drag-and-drop)

Week 2: Core Flow
├── Project CRUD + Frame Pair management
├── Transition template library (8 built-in)
├── Prompt Factory (template rendering + editor)
├── Mock AI provider + generation pipeline
└── BullMQ queue setup + task worker

Week 3: Results + Polish
├── Result Gallery with video playback
├── Mock AI evaluation + score display
├── Simple Timeline editor (drag, drop, trim)
├── FFmpeg export pipeline
├── Cost tracking (mock pricing)
└── UI polish, error states, loading states
```

### Phase 2: Real AI (Weeks 4-7)
**Theme: Connect to Real AI Models**

```
├── Seedance 2.0 adapter + integration
├── Kling adapter + integration
├── Jimeng adapter + integration
├── Model adapter abstraction layer
├── API key management with encryption
├── Multi-model batch generation
├── Webhook support for async callbacks
├── Real cost tracking with model API pricing
├── Prompt optimization per model
├── Result compare mode (side-by-side)
└── Re-roll with prompt variation strategies
```

### Phase 3: Collaboration & Scale (Weeks 8-12)
**Theme: Team Features + Performance**

```
├── Team workspace (invite, roles, permissions)
├── Custom template creation + editor
├── Template marketplace (publish, install, review)
├── Prompt collections with sharing
├── S3/R2 object storage migration
├── CDN for video delivery
├── Basic analytics dashboard (generations, costs, usage)
├── Batch CSV upload for frame pairs
├── Auto frame description (vision model)
├── Budget alerts + spending caps
└── Export presets per platform
```

### Phase 4: Advanced (Months 4-6)
**Theme: Power Features**

```
├── FastAPI extraction for heavy video processing
├── Real CLIP-based AI evaluation pipeline
├── Aesthetic scoring model
├── Advanced timeline (multi-track, keyframes, effects)
├── Audio library + BGM integration
├── Wanx, Runway Gen-3, Pika 2.0 adapters
├── Style transfer / Lora support
├── A/B testing framework for prompts
├── Scheduled generation (lower cost off-peak)
├── Watermarking + branding
├── Mobile-responsive design
├── Internationalization (zh-CN, en)
└── Public API for integrations
```

### Phase 5: Scale (Months 7-12)
**Theme: Enterprise + Ecosystem**

```
├── Veo, Sora adapters (when available)
├── Enterprise SSO (SAML/OIDC)
├── Custom model fine-tuning pipeline
├── Advanced analytics + custom reports
├── Usage-based billing integration (Stripe)
├── Webhook/API for CI/CD integration
├── Video hosting + embedding
├── Template monetization (creators earn revenue share)
├── AI-assisted prompt engineering (ChatGPT/Claude integration)
├── Multi-region deployment
├── SOC 2 compliance
└── SDK for custom integrations
```

### Technology Evolution Path

```
MVP (Weeks 1-3)              Phase 2-3 (Weeks 4-12)        Phase 4-5 (Months 4-12)
─────────────────────────────────────────────────────────────────────────────────
Next.js Monolith         →   Next.js + FastAPI BFF       →   Microservices (optional)
Local Storage            →   S3/R2 Object Storage        →   Multi-region CDN
Mock AI                  →   Real AI Models (3-6)        →   10+ Models + Fine-tuned
BullMQ (single worker)   →   BullMQ (multi-worker)       →   BullMQ + Celery hybrid
Simple FFmpeg            →   FFmpeg pipeline              →   GPU-accelerated transcoding
Basic Auth               →   Team Auth + RBAC             →   Enterprise SSO
Single Region            →   Single Region                →   Multi-region
```

---

## Appendix: Key Architectural Decisions

### ADR-001: Next.js Monolith for MVP, FastAPI Extraction in Phase 4

**Decision:** Use Next.js App Router with API Routes for the entire MVP backend. Extract video processing and evaluation to FastAPI in Phase 4 when real AI evaluation and heavy FFmpeg workloads justify the complexity.

**Rationale:**
- Single deployment target reduces initial DevOps overhead
- Same language (TypeScript) across frontend and backend enables faster iteration
- Prisma + Next.js integration is well-documented and mature
- The hard separation point is video processing, which is mock in MVP

**Trade-offs:** Node.js is suboptimal for FFmpeg and ML workloads. This is acceptable because:
- MVP uses mock AI (no real ML inference)
- MVP FFmpeg usage is basic concat (no heavy transcoding)
- Migration path is clear: extract specific routes to FastAPI

### ADR-002: BullMQ over Celery

**Decision:** Use BullMQ with Redis for task queue.

**Rationale:**
- Native JavaScript, no Python dependency in MVP
- Excellent UI (Bull Board) for debugging queues
- Sandboxed processors prevent worker crashes from affecting the queue
- Mature job lifecycle (delay, repeat, backoff, rate limit)

### ADR-003: Zustand + React Query over Redux

**Decision:** Use Zustand for client state, React Query for server state.

**Rationale:**
- Zustand: minimal boilerplate, TypeScript-native, no providers needed
- React Query: handles caching, refetching, optimistic updates for API data
- Clear separation: Zustand for UI state (selected items, open panels), React Query for server data
- Avoids the complexity of Redux Toolkit for an MVP-sized app

### ADR-004: shadcn/ui Component Library

**Decision:** Use shadcn/ui (Radix UI primitives + Tailwind) as the component foundation.

**Rationale:**
- Components are copied into the project (full control, no black-box dependency)
- Excellent accessibility (Radix primitives)
- Tailwind-compatible, consistent with the styling approach
- Rich set of components: dialogs, sheets, dropdowns, tables, tabs, command palette
- Active community, well-maintained

---

*End of Architecture Document*
