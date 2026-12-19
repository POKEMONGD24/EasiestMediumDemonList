
import { store } from '../main.js';
import { embed } from '../util.js';
import { score } from '../score.js';
import { fetchEditors, fetchListSummary, fetchLevelDetails } from '../content.js';

import Spinner from '../components/Spinner.js';
import LevelAuthors from '../components/List/LevelAuthors.js';

const roleIconMap = {
    owner: 'crown',
    admin: 'user-gear',
    helper: 'user-shield',
    dev: 'code',
    trial: 'user-lock',
};

export default {
    components: { Spinner, LevelAuthors },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="page-list">
            <div class="list-container">

<div class="list-search">
<img
    class="search-icon"
    :src="store.dark ? '/assets/search-dark.svg' : '/assets/search.svg'"
    alt=""
/>
    <input
        type="search"
        v-model="search"
        placeholder="Search levels"
        aria-label="Search levels"
    />
</div>


                <table class="list" v-if="list">
                    <tr v-for="item in filteredList" :key="item.index">
                        <td class="rank">
                            <p v-if="item.index + 1 <= 150" class="type-label-lg">
                                #{{ item.index + 1 }}
                            </p>
                            <p v-else class="type-label-lg">Legacy</p>
                        </td>
                        <td
                            class="level"
                            :class="{
                                'active': selected === item.index,
                                'error': !item.level
                            }"
                        >
                            <button @click="selectLevel(item.index)">
                                <span class="type-label-lg">
                                    {{ item.level?.name || \`Error (\${item.err}.json)\` }}
                                </span>
                            </button>
                        </td>
                    </tr>
                </table>
            </div>

            <div class="level-container">
                <div class="level" v-if="level">
                    <h1>{{ level.name }}</h1>

                    <LevelAuthors
                        :author="level.author"
                        :creators="level.creators"
                        :verifier="level.verifier"
                    ></LevelAuthors>

                    <div class="packs" v-if="level.packs && level.packs.length > 0">
                        <div
                            v-for="pack in level.packs"
                            class="tag"
                            :style="{ background: pack.colour }"
                        >
                            <p>{{ pack.name }}</p>
                        </div>
                    </div>

                    <iframe
                        class="video"
                        :src="embed(level.verification)"
                        frameborder="0"
                    ></iframe>

                    <div class="stats-container">
                        <ul class="stats">
                            <li>
                                <div class="type-title-sm">Points when completed</div>
                                <p>{{ score(selected + 1, 100, level.percentToQualify) }}</p>
                            </li>
                            <li>
                               <div class="type-title-sm">ID</div>
                                 <p
                                   class="copy-id"
                                   @click="copyID(level.id)"
                                   title="Click to copy ID"
                                  >
                                  {{ level.id }}
                                 </p>
                           </li>
                            <li>
                                <div class="type-title-sm">Password</div>
                                <p>{{ level.password || 'Free Copy' }}</p>
                            </li>
                        </ul>

                        <ul class="stats extra-stats">
<ul class="stats extra-stats">
    <li>
        <div class="type-title-sm">Tier</div>
        <a
            :href="'https://gdladder.com/level/' + level.id"
            target="_blank"
            rel="noopener noreferrer"
        >
            {{ level.tier }}
        </a>
    </li>
    <li>
        <div class="type-title-sm">Enjoyment</div>
        <a
            :href="'https://gdladder.com/level/' + level.id"
            target="_blank"
            rel="noopener noreferrer"
        >
            {{ level.enjoyment }}
        </a>
    </li>

                            <li>
                                <div class="type-title-sm">Length</div>
                                <p>{{ level.length }}</p>
                            </li>
                        </ul>

                        <ul class="stats extra-stats" v-if="level.mdsTier">
                            <li>
                                <div class="type-title-sm">MDS Tier</div>
                                <p>{{ level.mdsTier }}</p>
                            </li>
                        </ul>
                    </div>

                    <p></p>
                    <p class="description">
                        {{ level.desc || "No description yet." }}
                    </p>

                    <h2>Records</h2>
                    <p v-if="selected + 1 <= 500">
                        <strong>{{ level.percentToQualify }}%</strong> or better to qualify
                    </p>
                    <p v-else>This level accepts new records.</p>

                    <table class="records">
                        <tr v-for="record in level.records" class="record">
                            <td class="percent">
                                <p>{{ record.percent }}%</p>
                            </td>
                            <td class="user">
                                <a
                                    :href="record.link"
                                    target="_blank"
                                    class="type-label-lg"
                                >
                                    {{ record.user }}
                                </a>
                            </td>
                            <td class="mobile">
                                <img
                                    v-if="record.mobile"
                                    :src="\`/assets/phone-landscape\${store.dark ? '-dark' : ''}.svg\`"
                                    alt="Mobile"
                                >
                            </td>
                            <td class="hz">
                                <p>{{ record.hz }}Hz</p>
                            </td>
                        </tr>
                    </table>
                </div>

                <div
                    v-else
                    class="level"
                    style="height: 100%; justify-content: center; align-items: center;"
                >
                    <p>Someone broke a file, Ping a Staff Member</p>
                </div>
            </div>

            <div class="meta-container">
                <div class="meta">
                    <div class="errors" v-show="errors.length > 0">
                        <p class="error" v-for="error of errors">{{ error }}</p>
                    </div>

                    <div class="og">
                        <p class="type-label-md">
                            Original Layout by
                            <a href="https://tsl.pages.dev/#/" target="_blank">
                                The Shitty List
                            </a>
                        </p>
                    </div>

                    <template v-if="editors">
                        <h3>List Editors</h3>
                        <ol class="editors">
                            <li v-for="editor in editors">
                                <img
                                    :src="\`/assets/\${roleIconMap[editor.role]}\${store.dark ? '-dark' : ''}.svg\`"
                                    :alt="editor.role"
                                >
                                <a
                                    v-if="editor.link"
                                    class="type-label-lg link"
                                    target="_blank"
                                    :href="editor.link"
                                >
                                    {{ editor.name }}
                                </a>
                                <p v-else>{{ editor.name }}</p>
                            </li>
                        </ol>
                    </template>

                    <h3>Submission Requirements</h3>
                    <p>
                        Achieved the record listed on the site without using any hacks, secret ways, game breaking bugs or cheats.
                    </p>
                    <p>
                        You can submit a screenshot or a video of your completion in our Discord server.
                    </p>
                    <p>
                        If you disagree with a ranking, come tell us in the Discord.
                    </p>
                    <p>
                        Once a level falls onto the Legacy List, we will keep accepting records for it.
                    </p>
                </div>
            </div>
        </main>
    `,

    data: () => ({
        list: [],
        editors: [],
        search: "",
        loading: true,
        loadingLevel: false,
        selected: 0,
        errors: [],
        roleIconMap,
        store,
    }),

    computed: {
        filteredList() {
            if (!this.list) return [];

            const query = this.search.trim().toLowerCase();

            return this.list
                .map(([level, err], index) => ({ level, err, index }))
                .filter(({ level, err }) => {
                    if (!query) return true;

                    return (
                        level?.name?.toLowerCase().includes(query) ||
                        String(level?.id ?? '').includes(query) ||
                        String(err ?? '').toLowerCase().includes(query)
                    );
                });
        },

        level() {
            const level = this.list?.[this.selected]?.[0] ?? null;
            return level?.loaded ? level : null;
        }
    },

    async mounted() {
        this.list = await fetchListSummary();

        if (this.list && this.list.length > 0) {
            await this.selectLevel(0);
        }

        this.editors = await fetchEditors();

        if (!this.list) {
            this.errors = [
                'Failed to load list. Retry in a few minutes or notify list staff.',
            ];
        } else {
            this.errors.push(
                ...this.list
                    .filter(([_, err]) => err)
                    .map(([_, err]) => {
                        return `Failed to load level. (${err}.json)`;
                    }),
            );

            if (!this.editors) {
                this.errors.push('Failed to load list editors.');
            }
        }

        window.addEventListener('keydown', (e) => {
            if (
                ['INPUT', 'TEXTAREA'].includes(e.target.tagName) ||
                !this.filteredList.length
            ) return;

            const position = this.filteredList.findIndex(
                item => item.index === this.selected
            );

            if (e.key === 'ArrowDown') {
                e.preventDefault();

                const next = Math.min(
                    this.filteredList.length - 1,
                    position < 0 ? 0 : position + 1
                );

                this.selectLevel(this.filteredList[next].index);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();

                const previous = Math.max(
                    0,
                    position < 0 ? 0 : position - 1
                );

                this.selectLevel(this.filteredList[previous].index);
            }
        });

        this.loading = false;
    },

    methods: {
    embed,
    score,

    async copyID(id) {
        try {
            await navigator.clipboard.writeText(String(id));
        } catch (error) {
            console.error('Failed to copy ID:', error);
        }
    },

        async selectLevel(index) {
            this.selected = index;

            const entry = this.list[index];
            if (!entry || !entry[0] || entry[0].loaded) return;

            const summary = entry[0];
            this.loadingLevel = true;

            try {
                const details = await fetchLevelDetails(summary.path);
                this.list.splice(index, 1, [details, null]);
            } catch (error) {
                console.error("Failed to load selected level:", error);
                this.errors.push(`Failed to load level: ${summary.name}`);
            } finally {
                this.loadingLevel = false;
            }
        },
    },
};
