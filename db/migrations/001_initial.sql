-- I1-02 · Transaction et empreinte gérées par le gestionnaire de migrations.
CREATE TABLE schema_migrations (
  version INTEGER PRIMARY KEY CHECK(version > 0),
  checksum TEXT NOT NULL,
  applied_at TEXT NOT NULL
) STRICT;

CREATE TABLE profiles (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK(role IN ('child','parent','teacher')),
  first_name TEXT NOT NULL CHECK(length(trim(first_name)) BETWEEN 1 AND 60),
  avatar TEXT NOT NULL DEFAULT 'renard',
  code_hash TEXT,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision > 0),
  created_at TEXT NOT NULL,
  CHECK((role='child' AND code_hash IS NULL) OR
        (role<>'child' AND code_hash IS NOT NULL AND length(code_hash)>0))
) STRICT;

CREATE TABLE supervision (
  adult_id TEXT NOT NULL REFERENCES profiles(id),
  child_id TEXT NOT NULL REFERENCES profiles(id),
  PRIMARY KEY(adult_id,child_id),
  CHECK(adult_id<>child_id)
) STRICT;
CREATE INDEX supervision_child ON supervision(child_id,adult_id);

CREATE TABLE accessibility_settings (
  profile_id TEXT PRIMARY KEY REFERENCES profiles(id),
  font TEXT NOT NULL DEFAULT 'Lexend'
    CHECK(font IN ('Lexend','OpenDyslexic','Atkinson Hyperlegible')),
  font_px INTEGER NOT NULL DEFAULT 20 CHECK(font_px>=18),
  line_height REAL NOT NULL DEFAULT 1.6 CHECK(line_height>=1.5),
  spacing_em REAL NOT NULL DEFAULT 0.05 CHECK(spacing_em>0),
  line_guide INTEGER NOT NULL DEFAULT 0 CHECK(line_guide IN (0,1)),
  reduced_motion INTEGER NOT NULL DEFAULT 1 CHECK(reduced_motion IN (0,1)),
  speech_rate REAL NOT NULL DEFAULT 1.0 CHECK(speech_rate BETWEEN 0.5 AND 1.5),
  fluency_allowed INTEGER NOT NULL DEFAULT 0 CHECK(fluency_allowed IN (0,1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0)
) STRICT;

CREATE TABLE domains (
  id TEXT PRIMARY KEY CHECK(id IN ('math','fr')),
  label TEXT NOT NULL UNIQUE
) STRICT;

CREATE TABLE skills (
  id TEXT PRIMARY KEY,
  domain_id TEXT NOT NULL REFERENCES domains(id),
  story TEXT NOT NULL,
  label TEXT NOT NULL,
  source_page INTEGER NOT NULL CHECK(source_page>0),
  position INTEGER NOT NULL CHECK(position>0),
  fluency_capable INTEGER NOT NULL DEFAULT 0 CHECK(fluency_capable IN (0,1)),
  UNIQUE(domain_id,position),
  CHECK((domain_id='math' AND story GLOB 'M[0-9][0-9]') OR
        (domain_id='fr' AND story GLOB 'F[0-9][0-9]'))
) STRICT;

CREATE TABLE exercises (
  id TEXT PRIMARY KEY,
  skill_id TEXT NOT NULL REFERENCES skills(id),
  variant TEXT NOT NULL,
  version INTEGER NOT NULL CHECK(version>0),
  level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 3),
  source TEXT NOT NULL CHECK(source IN ('generator','bank')),
  spec_json TEXT NOT NULL CHECK(json_valid(spec_json)),
  published INTEGER NOT NULL DEFAULT 0 CHECK(published IN (0,1)),
  UNIQUE(skill_id,variant,version),
  UNIQUE(id,skill_id)
) STRICT;
CREATE INDEX exercises_pick ON exercises(skill_id,level,published);
CREATE UNIQUE INDEX exercises_live ON exercises(skill_id,variant) WHERE published=1;

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  skill_id TEXT NOT NULL REFERENCES skills(id),
  state TEXT NOT NULL CHECK(state IN ('active','paused','completed','abandoned')),
  mode TEXT NOT NULL DEFAULT 'zen' CHECK(mode IN ('zen','fluency')),
  size INTEGER NOT NULL CHECK(size BETWEEN 5 AND 8),
  started_at TEXT NOT NULL,
  ended_at TEXT,
  active_ms INTEGER NOT NULL DEFAULT 0 CHECK(active_ms>=0),
  timed_ms INTEGER NOT NULL DEFAULT 0 CHECK(timed_ms BETWEEN 0 AND active_ms),
  timing TEXT NOT NULL DEFAULT 'none' CHECK(timing IN ('none','running','partial','complete')),
  revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>0),
  UNIQUE(id,skill_id),
  UNIQUE(id,profile_id),
  CHECK((state IN ('active','paused') AND ended_at IS NULL) OR
        (state IN ('completed','abandoned') AND ended_at IS NOT NULL AND ended_at>=started_at))
) STRICT;
CREATE UNIQUE INDEX sessions_open ON sessions(profile_id) WHERE state IN ('active','paused');
CREATE INDEX sessions_history ON sessions(profile_id,started_at DESC,id);
CREATE INDEX sessions_progress ON sessions(profile_id,skill_id,started_at DESC);
CREATE INDEX sessions_skill ON sessions(skill_id);

CREATE TABLE session_items (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  skill_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  position INTEGER NOT NULL CHECK(position BETWEEN 1 AND 8),
  variant_key TEXT NOT NULL,
  seed TEXT,
  snapshot_json TEXT NOT NULL CHECK(json_valid(snapshot_json)),
  screen TEXT NOT NULL CHECK(screen IN ('question','hint','feedback','pending','done')),
  aid TEXT NOT NULL DEFAULT 'none' CHECK(aid IN ('none','hint','target_audio','both')),
  result TEXT CHECK(result IN ('independent','assisted','review','audio_only')),
  observer_id TEXT REFERENCES profiles(id),
  evaluated_at TEXT,
  decision_json TEXT CHECK(decision_json IS NULL OR json_valid(decision_json)),
  FOREIGN KEY(session_id,skill_id) REFERENCES sessions(id,skill_id),
  FOREIGN KEY(exercise_id,skill_id) REFERENCES exercises(id,skill_id),
  UNIQUE(session_id,position),
  UNIQUE(id,session_id),
  CHECK((result IS NULL AND evaluated_at IS NULL AND decision_json IS NULL)
     OR (result IS NOT NULL AND evaluated_at IS NOT NULL AND decision_json IS NOT NULL)),
  CHECK(screen NOT IN ('question','hint','pending') OR result IS NULL)
) STRICT;
CREATE INDEX items_exercise ON session_items(exercise_id,skill_id);
CREATE INDEX items_evaluated ON session_items(skill_id,evaluated_at,id);
CREATE INDEX items_observer ON session_items(observer_id);
CREATE INDEX items_variants ON session_items(session_id,variant_key);

CREATE TABLE attempts (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL REFERENCES session_items(id),
  ordinal INTEGER NOT NULL CHECK(ordinal IN (1,2)),
  outcome TEXT NOT NULL CHECK(outcome IN ('correct','incorrect')),
  feedback_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(item_id,ordinal)
) STRICT;

CREATE TABLE rewards (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK(kind IN ('star','coin','badge','accessory')),
  label TEXT NOT NULL,
  skill_id TEXT REFERENCES skills(id),
  cost INTEGER NOT NULL DEFAULT 0 CHECK(cost>=0),
  asset TEXT,
  CHECK((kind='badge' AND skill_id IS NOT NULL) OR
        (kind<>'badge' AND skill_id IS NULL)),
  CHECK((kind='accessory' AND cost>0 AND asset IS NOT NULL) OR
        (kind<>'accessory' AND cost=0)),
  UNIQUE(id,kind)
) STRICT;
CREATE UNIQUE INDEX reward_badge ON rewards(skill_id) WHERE kind='badge';
CREATE UNIQUE INDEX reward_currency ON rewards(kind) WHERE kind IN ('star','coin');

CREATE TABLE profile_rewards (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  reward_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  session_id TEXT,
  item_id TEXT,
  coin_delta INTEGER NOT NULL DEFAULT 0,
  granted_at TEXT NOT NULL,
  FOREIGN KEY(reward_id,kind) REFERENCES rewards(id,kind),
  FOREIGN KEY(session_id,profile_id) REFERENCES sessions(id,profile_id),
  FOREIGN KEY(item_id,session_id) REFERENCES session_items(id,session_id),
  CHECK((kind='star' AND session_id IS NOT NULL AND item_id IS NOT NULL AND coin_delta=0)
     OR (kind='coin' AND session_id IS NOT NULL AND item_id IS NULL AND coin_delta BETWEEN 1 AND 8)
     OR (kind='badge' AND session_id IS NOT NULL AND item_id IS NOT NULL AND coin_delta=0)
     OR (kind='accessory' AND session_id IS NULL AND item_id IS NULL AND coin_delta<0))
) STRICT;
CREATE UNIQUE INDEX star_once ON profile_rewards(item_id) WHERE kind='star';
CREATE UNIQUE INDEX coins_once ON profile_rewards(session_id) WHERE kind='coin';
CREATE UNIQUE INDEX owned_once ON profile_rewards(profile_id,reward_id)
  WHERE kind IN ('badge','accessory');
CREATE INDEX wallet ON profile_rewards(profile_id,granted_at);
CREATE INDEX grants_reward ON profile_rewards(reward_id,kind);
CREATE INDEX grants_session ON profile_rewards(session_id,profile_id);
CREATE INDEX grants_item ON profile_rewards(item_id,session_id);

CREATE TABLE request_receipts (
  actor_id TEXT NOT NULL REFERENCES profiles(id),
  request_key TEXT NOT NULL,
  request_digest TEXT NOT NULL,
  http_status INTEGER NOT NULL CHECK(http_status IN (200,201)),
  response_json TEXT NOT NULL CHECK(json_valid(response_json)),
  created_at TEXT NOT NULL,
  PRIMARY KEY(actor_id,request_key)
) STRICT;
