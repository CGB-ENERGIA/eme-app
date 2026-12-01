-- EME — exclusão de formulários só para Admin logado via portal
-- Rodar no SQL Editor do projeto ggptxlpyuojkgdxmtbwd, DEPOIS do deploy do app com login.
-- Leitura, criação e edição continuam liberadas sem login (preenchimento por link da equipe de campo).

ALTER TABLE public.formularios ENABLE ROW LEVEL SECURITY;

-- Remove policies antigas (alguma pode liberar DELETE para anon)
DO $$
DECLARE p record;
BEGIN
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'formularios' LOOP
    EXECUTE format('DROP POLICY %I ON public.formularios', p.policyname);
  END LOOP;
END $$;

CREATE POLICY "eme_select" ON public.formularios
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "eme_insert" ON public.formularios
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "eme_update" ON public.formularios
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

-- Projeto compartilhado com o Clientes: checa o papel específico do EME
CREATE POLICY "eme_delete_admin" ON public.formularios
  FOR DELETE TO authenticated
  USING ((auth.jwt() -> 'app_metadata' -> 'portal_roles' ->> 'eme-app') = 'admin');
