"""
Text endpoints: writing, editing, language, and the business copy tools.

Everything here takes text the user supplies and hands back text. Files and
media are handled by `document_function`; the API key session, history, and
open-ended prompting stay in `core`.
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from core.helper import (
    resolve_api_key_header as strip_authentication_header,
    resolve_batch_from_request,
    resolve_model_from_request,
    resolve_output_format_from_request,
)
from core.mixins import AIServiceMixin
from core.models import ChatRecord
from ai_service import generate_response_with_usage
from ai_service.tool_context import tool_instruction


# ----------------------------------------------------------------------
# Write & edit
# ----------------------------------------------------------------------

class WriterView(APIView):
    """
    API View for creating original and engaging text.
    This view now leverages robust error handling and a consistent response structure.
    """

    def post(self, request, *args, **kwargs):
        """
        Handles POST requests to generate written text.

        This method is responsible for request handling, validation, and
        returning a consistent API response format.
        """
        prompt = request.data.get("prompt")
        api_key = request.headers.get('Authorization')
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)

        if not prompt:

            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            system_instruction_string = tool_instruction(
                "Writer",
                "Write the requested draft from the supplied brief and key points. "
                "Creative invention is appropriate for fiction, but do not present "
                "invented statistics, sources or product claims as facts in nonfiction.",
            )
            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='writer', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)

            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:

            return Response(
                {"error": "An unexpected error occurred while processing your request."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class RewriterView(APIView):
    """
    API View for improving content with alternative options.
    This view now leverages robust error handling and a consistent response structure.
    """

    def post(self, request, *args, **kwargs):
        """
        Handles POST requests to generate rewritten text.

        This method is responsible for request handling, validation, and
        returning a consistent API response format.
        """
        prompt = request.data.get("prompt")
        api_key = request.headers.get('Authorization')
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)

        if not prompt:

            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            system_instruction_string = tool_instruction(
                "Rewriter",
                "Rewrite the supplied text according to the selected rewrite goal. "
                "Preserve its meaning and factual details. Keep the original tone unless "
                "a different tone is requested; make it persuasive only when requested. "
                "Expansion must not add unsupported facts. Return only the rewritten text "
                "unless the current request asks for commentary.",
            )
            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='rewriter', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)

            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:

            return Response(
                {"error": "An unexpected error occurred while processing your request."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class ProofreaderView(APIView):
    def post(self, request, *args, **kwargs):
        prompt = request.data.get("prompt")
        api_key = request.headers.get('Authorization')
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)
        if not prompt:
            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )
        try:
            system_instruction_string = tool_instruction(
                "Proofreader",
                "Correct only the errors covered by the selected proofreading mode and "
                "language variant. Preserve the author's voice, meaning and facts. "
                "Leave correct text unchanged; never invent errors or force a rewrite. "
                "Include a list of changes only when requested, and list only actual corrections.",
            )

            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='proofreader', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)
            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": f"An unexpected error occurred while processing your request. {e}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class SummarizerView(AIServiceMixin, APIView):
    """
    API View for summarizing complex information into clear insights.
    This view now leverages the robust error handling and response structure
    from the PromptView class.
    """
    default_system_instruction_string = tool_instruction(
        "Summarizer",
        "Summarize only the supplied source, keeping its meaning, uncertainty and key facts. "
        "Follow the requested length, focus and structure. Do not add outside information "
        "or summarize the task instructions themselves.",
    )

    def post(self, request, *args, **kwargs):
        """
        Handles POST requests to generate a summary from a prompt.

        This method is responsible for request handling, validation, and
        returning a consistent API response format.
        """
        prompt = request.data.get("prompt")
        api_key = strip_authentication_header(request.headers.get('Authorization')) or self._default_api_key()
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)
        if not prompt:
            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:
            system_instruction_string = self.default_system_instruction_string

            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='summarizer', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)

            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": "An unexpected error occurred while processing your request."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# ----------------------------------------------------------------------
# Language & analysis
# ----------------------------------------------------------------------

class TranslatorView(APIView):

    def post(self, request, *args, **kwargs):
        """
        Handles POST requests to translate text.

        Validates input, calls the translation logic, and returns a standardized API response.
        """
        prompt = request.data.get("prompt")
        target_language = request.data.get("target_language") or "English"
        source_language = request.data.get("source_language") or "English"
        api_key = request.headers.get('Authorization')
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)

        if not prompt:
            return Response(
                {"error": "Prompt is required."},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        try:

            system_instruction_string = tool_instruction(
                "Translator",
                f"Translate the supplied source text into {target_language} from {source_language}. "
                "Honor the selected register while preserving meaning, names, numbers and "
                "uncertainty. Translate only the source text, not surrounding task instructions. "
                "Return the translation without commentary unless requested.",
            )
            translation_text, usage = generate_response_with_usage(api_key=api_key, prompt=prompt, model=model,
                                                                  output_format=output_format,
                                                                  system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='translator', prompt=prompt, response=translation_text, api_key=api_key, batch=batch, **usage)

            return Response({
                "status": 200,
                "message": "success",
                "data": translation_text
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(
                {"error": "An unexpected error occurred while processing your request."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class SentimentAnalyzerView(APIView):
    """
    API View for analyzing the sentiment of a text prompt using the Gemini API.
    """
    def post(self, request, *args, **kwargs):
        """
        Handles POST requests to analyze the sentiment of a text prompt.
        """
        prompt = request.data.get("prompt")
        api_key = request.headers.get("Authorization")
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)
        if not prompt:
            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )
        try:
            system_instruction_string = tool_instruction(
                "Sentiment Analysis",
                "Analyze only the supplied source text at the selected level: overall, "
                "per topic or per entry. Support judgments with evidence from that text. "
                "Do not score the surrounding task instructions as part of the source, "
                "and do not infer opinions or motives that the source does not support.",
            )
            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='sentiment_analysis', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)
            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": 500,
                "message": "error",
                "data": "An unexpected error occurred while processing your request." + str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ----------------------------------------------------------------------
# Business
# ----------------------------------------------------------------------

class CopyWritingView(APIView):
    """
    API View for generating copywriting based on the prompt.
    """

    def post(self, request, *args, **kwargs):
        """
        Handles POST requests to generate copywriting.
        """
        prompt = request.data.get("prompt")
        api_key = request.headers.get('Authorization')
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)
        if not prompt:
            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )
        try:
            system_instruction_string = tool_instruction(
                "Copywriting",
                "Create copy for the requested channel, audience, tone and structure using "
                "the supplied offer and selling points. Do not invent prices, discounts, "
                "testimonials, guarantees or performance claims.",
            )
            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='copywriting', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)
            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": "An unexpected error occurred while processing your request."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class EmailGeneratorView(APIView):
    """
    API View for generating an email from a text prompt using the Gemini API.
    """

    def post(self, request, *args, **kwargs):
        """
        Handles POST requests to generate an email.
        """
        context = request.data.get("context")
        recipients = request.data.get("recipients")
        sender = request.data.get("sender")
        prompt = request.data.get("prompt")

        api_key = request.headers.get("Authorization")
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)

        # Validate before building the composed prompt — the old order
        # overwrote `prompt` first, so these checks could never fail.
        for field_name, value in (
            ("context", context),
            ("recipients", recipients),
            ("sender", sender),
            ("prompt", prompt),
        ):
            if not value:
                return Response(
                    {"error": f"A '{field_name}' is required in the request body."},
                    status=status.HTTP_400_BAD_REQUEST
                )
        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        prompt = f"""
            You are a skilled email generator. Your task is to generate an email from a text prompt.
            The email should be generated based on the following context:
            {context}
            The recipients of the email are:
            {recipients}
            The sender of the email is:
            {sender}
            The email should be generated based on the following prompt:
            {prompt}
        """

        system_instruction_string = tool_instruction(
            "Email Builder",
            "Draft an email using the supplied context, recipient, sender and requirements. "
            "Do not invent commitments, dates, attachments or contact information. "
            "Use clear placeholders for necessary details that were not provided.",
        )
        try:
            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='email_generation', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)
            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": 500,
                "message": "error",
                "data": "An unexpected error occurred while processing your request." + str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SocialMediaPostGeneratorView(APIView):
    """
    API View for generating a social media post from a text prompt using the Gemini API.
    """
    def post(self, request, *args, **kwargs):
        """
        Handles POST requests to generate a social media post.
        """
        prompt = request.data.get("prompt")

        platform = request.data.get("platform")
        tone = request.data.get("tone")
        audience = request.data.get("audience")

        hashtag_count = request.data.get("hashtag_count")
        include_emojis = request.data.get("include_emojis")
        include_cta = request.data.get("include_cta")
        post_length = request.data.get("post_length")

        brand_name = request.data.get("brand_name")
        brand_keywords = request.data.get("brand_keywords")

        api_key = request.headers.get("Authorization")
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)
        if not prompt:
            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )
        try:
            prompt = f"""
            Prompt:{prompt}
            Platform: {platform}
            Tone: {tone}
            Audience: {audience}
            Hashtag Count: {hashtag_count}
            Include Emojis: {include_emojis}
            Include CTA: {include_cta}
            Post Length: {post_length}
            Brand Name: {brand_name}
            Brand Keywords: {brand_keywords}
            """

            system_instruction_string = tool_instruction(
                "Social Caption",
                "Generate a post for the selected platform using the supplied topic and brand "
                "details. Honor the requested tone, audience, length, hashtag count, emoji and "
                "call-to-action choices, including choices set to false or zero. "
                "Do not invent offers, results or brand claims.",
            )

            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=system_instruction_string)
            ChatRecord.objects.create(method='social_media_post_generation', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)
            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": 500,
                "message": "error",
                "data": "An unexpected error occurred while processing your request." + str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ----------------------------------------------------------------------
# Ideas & data
# ----------------------------------------------------------------------

class IdeaGeneratorView(APIView):
    """
    API View for brainstorming: names, business ideas, angles, topics.

    A brainstorm wants many short, distinct options rather than one polished
    answer, which is a different instruction from every other text tool here.
    """

    KINDS = {
        "business": "business ideas someone could actually start",
        "names": "short, memorable names",
        "features": "product features",
        "content": "content topics",
        "angles": "marketing angles",
        "solutions": "ways to solve the problem",
    }

    def post(self, request, *args, **kwargs):
        prompt = request.data.get("prompt")
        kind = self.KINDS.get(str(request.data.get("kind") or "").strip().lower())
        constraints = request.data.get("constraints") or ""

        try:
            count = int(request.data.get("count") or 10)
        except (TypeError, ValueError):
            count = 10
        count = max(3, min(count, 30))

        api_key = request.headers.get("Authorization")
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)

        if not prompt:
            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        system_instruction_string = f"""
        You are a fast, practical brainstorming partner. Produce exactly {count}
        {kind or "ideas"}, each with one short sentence on why it could work.
        Unless another output format is selected, use a numbered list with each
        idea in bold on its own line.
        Make them genuinely different from each other rather than variations of
        one idea, and concrete rather than generic.
        {f"Respect these constraints: {constraints}" if constraints else ""}
        """

        try:
            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=tool_instruction("Idea Generator", system_instruction_string))
            ChatRecord.objects.create(method='idea_generation', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)
            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": 500,
                "message": "error",
                "data": "An unexpected error occurred while processing your request." + str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class DataFormatterView(APIView):
    """
    API View for cleaning, validating and converting pasted data.

    Two modes, because they are different jobs: `convert` returns the data in
    the shape asked for, `validate` returns what is wrong with it and changes
    nothing.
    """

    TARGETS = {
        "json": "JSON",
        "csv": "CSV",
        "table": "a Markdown table",
        "yaml": "YAML",
        "sql": "SQL INSERT statements",
        "xml": "XML",
    }

    def post(self, request, *args, **kwargs):
        prompt = request.data.get("prompt")
        target = self.TARGETS.get(str(request.data.get("target") or "json").strip().lower())
        mode = "validate" if str(request.data.get("mode") or "").strip().lower() == "validate" else "convert"
        instructions = request.data.get("instructions") or ""

        api_key = request.headers.get("Authorization")
        api_key = strip_authentication_header(api_key)
        model = resolve_model_from_request(request)
        output_format = resolve_output_format_from_request(request)
        batch = resolve_batch_from_request(request)

        if not prompt:
            return Response(
                {"error": "A 'prompt' is required in the request body."},
                status=status.HTTP_400_BAD_REQUEST
            )
        if not api_key:
            return Response(
                {"error": "Authorization header is required."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if mode == "validate":
            system_instruction_string = """
            You are a strict data validator. Report on the data the user pasted
            and nothing else: whether it parses, which format it appears to be,
            and every problem you find — malformed rows, inconsistent types,
            duplicate keys, missing values, encoding oddities — each as one
            short bullet with the line or key it applies to.
            Do not return a corrected copy of the data. If it is clean, say so
            in one line.
            """
        else:
            system_instruction_string = f"""
            You are a precise data converter. Convert the data the user pasted
            into {target or "JSON"}.
            Clean it as you go: trim whitespace, normalise obvious type and
            date inconsistencies, and drop rows that are entirely empty. Never
            invent or summarise values. Preserve their order and keep every
            field unless the user explicitly requests a different order or
            asks to remove specific fields.
            Return the converted data only — no prose, no explanation, no code
            fence.
            """

        if instructions:
            system_instruction_string += f"\n            Also follow these instructions: {instructions}"

        try:
            response_data, usage = generate_response_with_usage(prompt=prompt, api_key=api_key, model=model,
                                                               output_format=output_format,
                                                               system_instruction_string=tool_instruction("Data Formatter", system_instruction_string))
            ChatRecord.objects.create(method='data_formatting', prompt=prompt, response=response_data, api_key=api_key, batch=batch, **usage)
            return Response({
                "status": 200,
                "message": "success",
                "data": response_data
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                "status": 500,
                "message": "error",
                "data": "An unexpected error occurred while processing your request." + str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
