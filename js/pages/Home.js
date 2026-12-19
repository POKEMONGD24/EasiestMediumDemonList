
import { fetchEditors } from '../content.js';
import { store } from '../main.js';

const roleIconMap = {
    owner: 'crown',
    admin: 'user-gear',
    helper: 'user-shield',
    dev: 'code',
    trial: 'user-lock',
};
export default {
data: () => ({
    editors: [],
    changelog: [],
    levelCount: 0,
    loading: true,
    currentPage: 1,
    itemsPerPage: 10,
    roleIconMap,
    store,
}),

    computed: {
        totalPages() {
            return Math.max(
                1,
                Math.ceil(this.changelog.length / this.itemsPerPage)
            );
        },

        paginatedChangelog() {
            const start = (this.currentPage - 1) * this.itemsPerPage;

            return this.changelog.slice(
                start,
                start + this.itemsPerPage
            );
        },
    },

    async mounted() {
        const [editors, changelog, levels] = await Promise.all([
            fetchEditors(),
            fetch('/data/_changelog.json').then(r => {
                if (!r.ok) throw new Error('Changelog unavailable');
                return r.json();
            }).catch(() => []),

            fetch('/data/_list-summary.json').then(r => {
                if (!r.ok) throw new Error('List unavailable');
                return r.json();
            }).catch(() => []),
        ]);

        this.editors = editors || [];

        this.changelog = Array.isArray(changelog)
            ? changelog.slice().sort((a, b) =>
                (b.date || '').localeCompare(a.date || '') ||
                (b.id || 0) - (a.id || 0)
            )
            : [];

        this.levelCount = levels.length || 0;

        this.loading = false;
    },

    methods: {
        formatDate(date) {
            if (!date) return '';
            return date.split('-').reverse().join('/');
        },

        getDescription(entry) {
            switch (entry.action) {
                case 'Placed':
                    return `placed at #${entry.toRank}.`;

                case 'Removed':
                    return 'removed from the list.';

                case 'Moved':
                    return `moved from #${entry.fromRank} to #${entry.toRank}.`;

                case 'Promoted':
                    return `promoted to ${entry.toList}.`;

                case 'Demoted':
                    return `demoted to ${entry.toList}.`;

                default:
                    return 'list updated.';
            }
        },

        goToPage(page) {
            this.currentPage = Math.max(
                1,
                Math.min(this.totalPages, page)
            );
        },
    },

    template: `
        <main class="page-home" v-if="!loading">

            <div class="home-container">

                <section class="text-container">
                    <h1>
                        Welcome to the
                        <span class="gradient-text">EMDL</span>!
                    </h1>

                    <hr class="divider">

                    <p>
                        Welcome to the Easiest Medium Demon List!
                        A community-driven ranking of the easiest
                        Medium Demons in Geometry Dash.

                        The list is based on player opinions and
                        is not an objective measurement of difficulty.
                    </p>
                </section>

                <section class="changelog-container">

                    <h2>
                        Changelog
                        <hr class="divider">
                    </h2>

                    <ol class="home-changelog">
                        <li
                            v-for="entry in paginatedChangelog"
                            :key="entry.id"
                        >
                            <p>
                                <span class="change-date">
                                    {{ formatDate(entry.date) }}
                                </span>

                                <strong>{{ entry.level }}</strong>

                                {{ getDescription(entry) }}
                            </p>
                        </li>
                    </ol>

                    <div class="pagination">

                        <button
                            class="btn"
                            :disabled="currentPage === 1"
                            @click="goToPage(currentPage - 1)"
                        >
                            Previous
                        </button>

                        <span class="page-number">
                            {{ currentPage }} / {{ totalPages }}
                        </span>

                        <button
                            class="btn"
                            :disabled="currentPage === totalPages"
                            @click="goToPage(currentPage + 1)"
                        >
                            Next
                        </button>

                    </div>

                    <router-link
                        to="/changelog"
                        class="home-more"
                    >
                        View full changelog →
                    </router-link>

                </section>

            </div>

            <aside class="side-container">

                <section class="weekly-container">

                    <h2>
                        Weekly Demon
                        <hr class="divider">
                    </h2>

                    <div class="weekly-placeholder">
                        <span>Coming soon</span>
                    </div>

                    <p class="type-label-md">
                        The weekly featured demon will appear here.
                    </p>

                </section>

                <section class="meta-container">

                    <h2>
                        Staff
                        <hr class="divider">
                    </h2>

                    <ol class="home-staff">
                        <li v-for="editor in editors" :key="editor.name">
                            <img
                                :src="`/assets/${roleIconMap[editor.role]}${store.dark ? '-dark' : ''}.svg`"
                                :alt="editor.role"
                            >

                            <a
                                v-if="editor.link"
                                class="type-label-lg"
                                :href="editor.link"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {{ editor.name }}
                            </a>

                            <p v-else>{{ editor.name }}</p>
                        </li>
                    </ol>

                </section>

                        <li
                            v-for="editor in editors"
                            :key="editor.name"
                        >
                            <span
                                class="staff-role"
                                :class="'role-' + editor.role"
                            >
                                {{ editor.role }}
                            </span>

                            <a
                                v-if="editor.link"
                                :href="editor.link"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {{ editor.name }}
                            </a>

                            <span v-else>
                                {{ editor.name }}
                            </span>
                        </li>

                    </ul>

                </section>

                <section class="meta-container list-stats">

                    <h2>List Statistics</h2>

                    <p>
                        <strong>{{ levelCount }}</strong>
                        levels currently listed
                    </p>

                </section>

            </aside>

        </main>

        <main v-else class="home-loading">
            <p>Loading homepage...</p>
        </main>
    `,
};
