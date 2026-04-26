<?php
// ── Load & parse XML ───────────────────────────────────────────────────
$xmlFile = 'students.xml';

if (!file_exists($xmlFile)) {
    die('<p style="color:red;font-family:sans-serif;padding:40px;">
         Error: students.xml not found.</p>');
}

$xml = simplexml_load_file($xmlFile);
$std = $xml->STD;   // first student = CV owner

// ── Helper: get field safely ───────────────────────────────────────────
function val($node) {
    return htmlspecialchars((string)$node, ENT_QUOTES, 'UTF-8');
}

function gpaClass($gpa) {
    $g = (float)$gpa;
    if ($g >= 3.5) return 'gpa-high';
    if ($g >= 2.5) return 'gpa-mid';
    return 'gpa-low';
}

$name       = val($std->NAME);
$major      = val($std->MAJOR);
$gpa        = val($std->GPA);
$email      = val($std->EMAIL);
$phone      = val($std->PHONE);
$stdId      = val($std->{'STD-ID'});
$year       = val($std->YEAR);
$linkedin   = val($std->LINKEDIN);
$degree     = val($std->EDUCATION->DEGREE);
$university = val($std->EDUCATION->UNIVERSITY);
$graduation = val($std->EDUCATION->GRADUATION);
$gpaLabel   = gpaClass($gpa);

$firstName  = explode(' ', $name)[0];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="CV of <?= $name ?> — <?= $major ?> Student">
    <title><?= $name ?> — CV</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>

<header>
    <div class="header-badge">CV</div>
    <h1><?= $name ?></h1>
    <p><?= $major ?> Student &mdash; University of HAIL</p>
</header>

<div class="container">

    <!-- ── Contact ──────────────────────────────────────────────── -->
    <div class="section">
        <h2>Contact Information</h2>

        <div class="info-row">
            <span class="info-label">Name</span>
            <span class="info-value"><?= $name ?></span>
        </div>
        <div class="info-row">
            <span class="info-label">Student ID</span>
            <span class="info-value"><code><?= $stdId ?></code></span>
        </div>
        <div class="info-row">
            <span class="info-label">Major</span>
            <span class="info-value"><?= $major ?></span>
        </div>
        <div class="info-row">
            <span class="info-label">Year</span>
            <span class="info-value">Year <?= $year ?></span>
        </div>
        <div class="info-row">
            <span class="info-label">GPA</span>
            <span class="info-value">
                <span class="gpa-badge <?= $gpaLabel ?>">
                    <?= $gpa ?> <span class="gpa-scale">/ 4.0</span>
                </span>
            </span>
        </div>
        <div class="info-row">
            <span class="info-label">Email</span>
            <span class="info-value">
                <a href="mailto:<?= $email ?>"><?= $email ?></a>
            </span>
        </div>
        <div class="info-row">
            <span class="info-label">Phone</span>
            <span class="info-value">
                <a href="tel:<?= $phone ?>"><?= $phone ?></a>
            </span>
        </div>
        <div class="info-row">
            <span class="info-label">LinkedIn</span>
            <span class="info-value">
                <a href="<?= $linkedin ?>" target="_blank" rel="noopener">View Profile &nearr;</a>
            </span>
        </div>
    </div>

    <!-- ── Education ────────────────────────────────────────────── -->
    <div class="section">
        <h2>Education</h2>

        <div class="info-row">
            <span class="info-label">Degree</span>
            <span class="info-value"><?= $degree ?></span>
        </div>
        <div class="info-row">
            <span class="info-label">University</span>
            <span class="info-value"><?= $university ?></span>
        </div>
        <div class="info-row">
            <span class="info-label">Graduation</span>
            <span class="info-value"><?= $graduation ?></span>
        </div>
    </div>

    <!-- ── Skills ───────────────────────────────────────────────── -->
    <div class="section">
        <h2>Skills</h2>
        <ul>
            <?php foreach ($std->SKILLS->SKILL as $skill): ?>
                <li><?= val($skill) ?></li>
            <?php endforeach; ?>
        </ul>
    </div>

    <!-- ── Projects ─────────────────────────────────────────────── -->
    <div class="section">
        <h2>Projects</h2>
        <div class="projects-grid">
            <?php foreach ($std->PROJECTS->PROJECT as $project): ?>
                <div class="project-card">
                    <div class="project-title"><?= val($project->TITLE) ?></div>
                    <div class="project-desc"><?= val($project->DESC) ?></div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>

    <!-- ── Experience ───────────────────────────────────────────── -->
    <div class="section">
        <h2>Experience</h2>
        <?php foreach ($std->EXPERIENCE->JOB as $job): ?>
            <div class="info-row exp-row">
                <div>
                    <div class="exp-title"><?= val($job->TITLE) ?></div>
                    <div class="exp-desc"><?= val($job->DESC) ?></div>
                </div>
            </div>
        <?php endforeach; ?>
    </div>

</div>

<footer>
    <p>© <?= date('Y') ?> <?= $firstName ?> — Generated by PHP from XML</p>
</footer>

<script src="script.js"></script>
</body>
</html>
