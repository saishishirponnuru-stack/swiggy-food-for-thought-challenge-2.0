<script lang="ts">
  import { page } from '$app/state';
</script>

<section class="page narrow">
  <p class="eyebrow">LET’S GET YOU BACK</p>
  <h1>
    {page.error?.status === 401
      ? 'Sign in to continue.'
      : page.error?.status === 403
        ? 'This area needs a different membership.'
        : 'Something needs attention.'}
  </h1>
  <p class="notice">{page.error?.message}</p>
  <div class="actions">
    <a class="primary" href={page.error?.status === 401 ? '/login' : '/'}>
      {page.error?.status === 401 ? 'Sign in' : 'Back to food'}
    </a><a class="secondary" href="/profile">Your account</a>
  </div>
</section>
