/* Scriptura & Skyr "was this written by AI?" Yes/No poll on tools.html.
   Votes require analytics cookies (same consent key as the CV gate) and are
   sent to GA4 as ai_guess_yes / ai_guess_no. */
(function () {
    var VOTED_KEY = 'ai_guess_voted';
    var pendingAnswer = null;

    function byId(id) { return document.getElementById(id); }

    function hasConsent() {
        return typeof window.hasAnalyticsConsent === 'function' && window.hasAnalyticsConsent();
    }

    function grantConsent() {
        if (typeof window.grantAnalyticsConsent === 'function') window.grantAnalyticsConsent();
    }

    function alreadyVoted() {
        try {
            return localStorage.getItem(VOTED_KEY) === 'yes' || localStorage.getItem(VOTED_KEY) === 'no';
        } catch (e) {
            return false;
        }
    }

    function rememberedVote() {
        try {
            return localStorage.getItem(VOTED_KEY);
        } catch (e) {
            return null;
        }
    }

    function setVoted(answer) {
        try {
            localStorage.setItem(VOTED_KEY, answer);
        } catch (e) {}
    }

    function sendVote(answer) {
        if (typeof gtag === 'function') {
            gtag('event', answer === 'yes' ? 'ai_guess_yes' : 'ai_guess_no');
        }
        setVoted(answer);
        showStatus(answer);
    }

    function showStatus(answer) {
        var status = byId('ai-poll-status');
        var buttons = document.querySelectorAll('.ai-poll-buttons button');
        buttons.forEach(function (btn) {
            btn.disabled = true;
            btn.classList.toggle('is-selected', btn.getAttribute('data-answer') === answer);
        });
        if (status) {
            status.hidden = false;
            status.textContent = answer === 'yes' ? 'You voted Yes.' : 'You voted No.';
        }
    }

    function openVoteConsent(answer) {
        pendingAnswer = answer;
        var modal = byId('vote-consent-modal');
        if (modal) modal.style.display = 'flex';
    }

    function closeVoteConsent() {
        pendingAnswer = null;
        var modal = byId('vote-consent-modal');
        if (modal) modal.style.display = 'none';
    }

    window.voteAiGuess = function (answer) {
        if (answer !== 'yes' && answer !== 'no') return;
        if (alreadyVoted()) {
            showStatus(rememberedVote());
            return;
        }
        if (hasConsent()) {
            sendVote(answer);
            return;
        }
        openVoteConsent(answer);
    };

    window.acceptVoteConsent = function () {
        var answer = pendingAnswer;
        grantConsent();
        closeVoteConsent();
        if (answer === 'yes' || answer === 'no') sendVote(answer);
    };

    window.declineVoteConsent = function () {
        closeVoteConsent();
    };

    document.addEventListener('DOMContentLoaded', function () {
        if (alreadyVoted()) showStatus(rememberedVote());
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && byId('vote-consent-modal') && byId('vote-consent-modal').style.display !== 'none') {
            closeVoteConsent();
        }
    });
})();
