import { fetchLeaderboard } from "../content.js";
import { localize, getFontColour } from "../util.js";
 
import Spinner from "../components/Spinner.js";

export default {
    components: {
        Spinner,
    },
    data: () => ({
        leaderboard: [],
        loading: true,
        selected: 0,
        err: [],
        playerSearch: "",
    }),
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-leaderboard-container">
            <div class="page-leaderboard">
                <div class="error-container">
                    <p class="error" v-if="err.length > 0">
                        Leaderboard may be incorrect, as the following levels could not be loaded: {{ err.join(', ') }}
                    </p>
                </div>
                <div class="board-container">
<div class="list-search">
    <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="10.8" cy="10.8" r="6.8"></circle>
        <path d="m16 16 5 5"></path>
    </svg>
    <input
        type="search"
        v-model="playerSearch"
        placeholder="Search users"
        aria-label="Search users"
    />
</div>
                    <table class="board">
                           <tr v-for="(ientry, i) in filteredLeaderboard" :key="ientry.id">
                            <td class="rank">
                                <p class="type-label-lg">#{{ i + 1 }}</p>
                            </td>
                            <td class="total">
                                <p class="type-label-lg">{{ localize(ientry.total) }}</p>
                            </td>
                            <td class="user" :class="{ 'active': selected == i }">
                                <button @click="selected = i">
                                    <span class="type-label-lg">{{ ientry.user }}</span>
                                </button>
                            </td>
                        </tr>
                    </table>
                </div>
                <div class="player-container">
                    <div class="player">
                        <h1>#{{ selected + 1 }} {{ entry.user }}</h1>
                        <h3>{{ entry.total }}</h3>
                        
                <!-- PACKS -->
                        <h2 v-if="entry.packs?.length">Packs</h2>
                        <div v-if="entry.packs?.length" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;">
                    <div v-for="pack in entry.packs"
                        class="tag"
                        :style="{
                            background: pack.colour,
                            color: getFontColour(pack.colour),
                            padding: '8px 12px',
                            borderRadius: '14px',
                            lineHeight: '1.1'
                        }">
                        {{ pack.name }}
                    </div>
    </div>
                        <h2 v-if="entry.verified.length > 0">Verified ({{ entry.verified.length}})</h2>
                        <table class="table">
                            <tr v-for="score in entry.verified">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                        <h2 v-if="entry.completed.length > 0">Completed ({{ entry.completed.length }})</h2>
                        <table class="table">
                            <tr v-for="score in entry.completed">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                        <h2 v-if="entry.progressed.length > 0">Progressed ({{entry.progressed.length}})</h2>
                        <table class="table">
                            <tr v-for="score in entry.progressed">
                                <td class="rank">
                                    <p>#{{ score.rank }}</p>
                                </td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="score.link">{{ score.percent }}% {{ score.level }}</a>
                                </td>
                                <td class="score">
                                    <p>+{{ localize(score.score) }}</p>
                                </td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    `,
computed: {
    entry() {
        return this.filteredLeaderboard?.[this.selected] ?? {
            user: '',
            total: 0,
            verified: [],
            completed: [],
            progressed: [],
            packs: []
        };
    },

    filteredLeaderboard() {
        if (!this.playerSearch) return this.leaderboard;

        return this.leaderboard.filter(player =>
            player.user.toLowerCase().includes(this.playerSearch.toLowerCase())
        );
    },
},
    async mounted() {
        const [leaderboard, err] = await fetchLeaderboard();
        this.leaderboard = leaderboard;
        this.err = err;
        // Hide loading spinner
        this.loading = false;
        window.addEventListener('keydown', (e) => {
    if (!this.filteredLeaderboard || this.filteredLeaderboard.length === 0) return;

    if (e.key === 'ArrowDown') {
        this.selected = Math.min(this.filteredLeaderboard.length - 1, this.selected + 1);
    } else if (e.key === 'ArrowUp') {
        this.selected = Math.max(0, this.selected - 1);
    }
});
    },
    methods: {
        localize,
        getFontColour,
    },
};
